"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mailspring_exports_1 = require("mailspring-exports");
const mailspring_component_kit_1 = require("mailspring-component-kit");
const mailspring_store_1 = __importDefault(require("mailspring-store"));
const message_trash_1 = require("./message-trash");
const unthreaded_state_1 = __importDefault(require("./unthreaded-state"));
const { Message } = require('mailspring-exports');
class VisibleMessagesStore extends mailspring_store_1.default {
    constructor() {
        super();
        this._onPerspectiveChanged = () => {
            if (unthreaded_state_1.default.enabled()) {
                this._reloadPerspective();
            }
        };
        this._onUnthreadedStateChanged = () => {
            const enabled = unthreaded_state_1.default.enabled();
            const layout = unthreaded_state_1.default.layout();
            if (enabled !== this._lastEnabled) {
                this._lastEnabled = enabled;
                this._lastLayout = layout;
                if (enabled) {
                    this._reloadPerspective();
                }
                else {
                    this._requestId += 1;
                    this._messageRequestId += 1;
                    this._disposeSubscription();
                    this._cancelMessageReload();
                    this._threads = [];
                    this._items = [];
                    this._loading = false;
                    this.trigger();
                }
                return;
            }
            if (enabled && layout !== this._lastLayout) {
                this._lastLayout = layout;
                this._scheduleMessageReload(0);
            }
        };
        this._onDatabaseChanged = change => {
            if (!unthreaded_state_1.default.enabled() || !change || change.objectClass !== 'Message') {
                return;
            }
            const visibleThreadIds = new Set(this._threads.map(thread => thread.id));
            const affectsVisibleThread = (change.objects || []).some(message => visibleThreadIds.has(message.threadId));
            if (affectsVisibleThread) {
                this._scheduleMessageReload();
            }
        };
        this._reloadPerspective = () => {
            this._disposeSubscription();
            this._cancelMessageReload();
            this._requestId += 1;
            this._messageRequestId += 1;
            const requestId = this._requestId;
            const threadSubscription = mailspring_exports_1.FocusedPerspectiveStore.current().threads();
            if (!threadSubscription) {
                this._threads = [];
                this._items = [];
                this._loading = false;
                unthreaded_state_1.default.ensureValidSelection([]);
                this.trigger();
                return;
            }
            this._loading = true;
            this.trigger();
            threadSubscription.replaceRange({ start: 0, end: 200 });
            this._subscription = mailspring_exports_1.Rx.Observable.fromNamedQuerySubscription('unthreaded-visible-threads', threadSubscription).subscribe(resultSet => {
                if (!this._started || !unthreaded_state_1.default.enabled() || requestId !== this._requestId) {
                    return;
                }
                const threads = resultSet.models ? resultSet.models() : [];
                this._threads = threads;
                this._scheduleMessageReload();
            });
        };
        this._items = [];
        this._loading = false;
        this._subscription = null;
        this._requestId = 0;
        this._messageRequestId = 0;
        this._messageReloadTimer = null;
        this._threads = [];
        this._started = false;
        this._lastEnabled = unthreaded_state_1.default.enabled();
        this._lastLayout = unthreaded_state_1.default.layout();
    }
    start() {
        if (this._started) {
            return;
        }
        this._started = true;
        this._lastEnabled = unthreaded_state_1.default.enabled();
        this._lastLayout = unthreaded_state_1.default.layout();
        this.listenTo(mailspring_exports_1.FocusedPerspectiveStore, this._onPerspectiveChanged);
        this.listenTo(mailspring_exports_1.DatabaseStore, this._onDatabaseChanged);
        this.listenTo(unthreaded_state_1.default, this._onUnthreadedStateChanged);
        if (this._lastEnabled) {
            this._reloadPerspective();
        }
    }
    stop() {
        if (!this._started) {
            return;
        }
        this._started = false;
        this._requestId += 1;
        this._messageRequestId += 1;
        this._disposeSubscription();
        this._cancelMessageReload();
        this.stopListeningToAll();
        this._threads = [];
        this._items = [];
        this._loading = false;
    }
    items() {
        return this._items;
    }
    loading() {
        return this._loading;
    }
    _disposeSubscription() {
        if (this._subscription) {
            this._subscription.dispose();
            this._subscription = null;
        }
    }
    _cancelMessageReload() {
        if (this._messageReloadTimer) {
            clearTimeout(this._messageReloadTimer);
            this._messageReloadTimer = null;
        }
    }
    _shouldIncludeMessage(message) {
        if (!message || message.isHidden()) {
            return false;
        }
        const viewingTrash = mailspring_exports_1.FocusedPerspectiveStore.current().categoriesSharedRole() === 'trash';
        if (viewingTrash) {
            return true;
        }
        if (unthreaded_state_1.default.enabled() && unthreaded_state_1.default.isGrouped()) {
            return true;
        }
        return !message_trash_1.isMessageInTrash(message);
    }
    _scheduleMessageReload(delay = 100) {
        this._cancelMessageReload();
        this._messageReloadTimer = setTimeout(() => {
            this._messageReloadTimer = null;
            this._loadMessagesForThreads(this._requestId, this._threads);
        }, delay);
    }
    async _loadMessagesForThreads(requestId, threads) {
        const messageRequestId = ++this._messageRequestId;
        const ids = threads.map(thread => thread.id);
        if (ids.length === 0) {
            this._items = [];
            this._loading = false;
            unthreaded_state_1.default.ensureValidSelection([]);
            this.trigger();
            return;
        }
        const threadMap = {};
        threads.forEach(thread => {
            threadMap[thread.id] = thread;
        });
        try {
            const messages = (await mailspring_exports_1.DatabaseStore.findAll(Message, { threadId: ids }))
                .filter(message => this._shouldIncludeMessage(message))
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map(message => ({
                id: message.id,
                message,
                thread: threadMap[message.threadId],
            }))
                .filter(item => !!item.thread);
            if (!this._started ||
                !unthreaded_state_1.default.enabled() ||
                requestId !== this._requestId ||
                messageRequestId !== this._messageRequestId) {
                return;
            }
            this._items = messages;
            this._loading = false;
            unthreaded_state_1.default.ensureValidSelection(messages);
            this.trigger();
        }
        catch (err) {
            if (requestId === this._requestId && messageRequestId === this._messageRequestId) {
                this._loading = false;
                this.trigger();
            }
            console.error('mailspring-unthreaded: Unable to load visible messages', err);
        }
    }
}
exports.visibleMessagesStore = new VisibleMessagesStore();
class UnthreadedThreadList extends mailspring_exports_1.React.Component {
    constructor(props) {
        super(props);
        this._getState = () => ({
            enabled: unthreaded_state_1.default.enabled(),
            layout: unthreaded_state_1.default.layout(),
            items: exports.visibleMessagesStore.items(),
            loading: exports.visibleMessagesStore.loading(),
            selected: unthreaded_state_1.default.selected(),
            expandedThreads: this.state && this.state.expandedThreads ? this.state.expandedThreads : {},
        });
        this._onChange = () => {
            this.setState(this._getState());
        };
        this._onSelect = (item, { expandThread = true } = {}) => {
            unthreaded_state_1.default.setSelected(item);
            if (item && item.thread) {
                if (expandThread && unthreaded_state_1.default.isGrouped()) {
                    this.setState(prevState => ({
                        expandedThreads: Object.assign(Object.assign({}, prevState.expandedThreads), { [item.thread.id]: true }),
                    }));
                }
                mailspring_exports_1.Actions.setFocus({ collection: 'thread', item: item.thread });
            }
        };
        this._onToggleThread = threadId => {
            this.setState(prevState => ({
                expandedThreads: Object.assign(Object.assign({}, prevState.expandedThreads), { [threadId]: !prevState.expandedThreads[threadId] }),
            }));
        };
        this._onGroupHeaderClick = group => {
            const leadItem = group && group.items && group.items[0];
            if (!leadItem) {
                return;
            }
            this._onSelect(leadItem, { expandThread: false });
            if (group.items.length > 1) {
                this._onToggleThread(group.id);
            }
        };
        this.state = this._getState();
    }
    componentDidMount() {
        this._unsubscribers = [
            exports.visibleMessagesStore.listen(this._onChange),
            unthreaded_state_1.default.listen(this._onChange),
        ];
    }
    componentWillUnmount() {
        (this._unsubscribers || []).forEach(unsub => unsub());
    }
    shouldComponentUpdate(nextProps, nextState) {
        return !mailspring_exports_1.Utils.isEqualReact(nextProps, this.props) || !mailspring_exports_1.Utils.isEqualReact(nextState, this.state);
    }
    _renderCore() {
        const Core = UnthreadedThreadList.CoreComponent;
        return Core ? mailspring_exports_1.React.createElement(Core, Object.assign({}, this.props)) : mailspring_exports_1.React.createElement("div", null);
    }
    _groupedItems() {
        const groups = [];
        const groupsByThreadId = {};
        this.state.items.forEach(item => {
            const threadId = item.thread && item.thread.id;
            if (!threadId) {
                return;
            }
            if (!groupsByThreadId[threadId]) {
                groupsByThreadId[threadId] = {
                    id: threadId,
                    thread: item.thread,
                    items: [],
                    latestDate: item.message.date,
                };
                groups.push(groupsByThreadId[threadId]);
            }
            groupsByThreadId[threadId].items.push(item);
            if (new Date(item.message.date).getTime() > new Date(groupsByThreadId[threadId].latestDate).getTime()) {
                groupsByThreadId[threadId].latestDate = item.message.date;
            }
        });
        groups.forEach(group => {
            group.items.sort((a, b) => new Date(a.message.date).getTime() - new Date(b.message.date).getTime());
        });
        groups.sort((a, b) => new Date(b.latestDate).getTime() - new Date(a.latestDate).getTime());
        return groups;
    }
    _renderUngroupedList() {
        return this.state.items.map((item, index) => this._renderItem(item, {
            isLast: index === this.state.items.length - 1,
        }));
    }
    _isInTrash(item) {
        return !!item && !!item.message && message_trash_1.isMessageInTrash(item.message);
    }
    _renderItem(item, { nested = false, isLast = false, onClick = null } = {}) {
        const selectedId = this.state.selected && this.state.selected.message && this.state.selected.message.id;
        const selected = selectedId === item.message.id;
        const inTrash = this._isInTrash(item);
        const from = item.message.from && item.message.from[0];
        const fromName = from ? from.displayName({ compact: true }) : '';
        const subject = item.message.subject || '(No Subject)';
        const date = item.message.date ? new Date(item.message.date).toLocaleString() : '';
        return (mailspring_exports_1.React.createElement("div", { key: item.message.id, className: `unthreaded-row ${nested ? 'nested' : ''} ${isLast ? 'last' : ''} ${selected ? 'selected' : ''} ${item.message.unread ? 'unread' : ''} ${inTrash ? 'in-trash' : ''}`, onClick: event => {
                event.stopPropagation();
                if (onClick) {
                    onClick(item);
                    return;
                }
                this._onSelect(item);
            } },
            mailspring_exports_1.React.createElement("div", { className: "unthreaded-row-top" },
                mailspring_exports_1.React.createElement("div", { className: `unthreaded-from ${inTrash ? 'trashed' : ''}` }, fromName),
                mailspring_exports_1.React.createElement("div", { className: `unthreaded-row-meta ${inTrash ? 'trashed' : ''}` },
                    mailspring_exports_1.React.createElement("div", { className: "unthreaded-date" }, date))),
            mailspring_exports_1.React.createElement("div", { className: `unthreaded-subject ${inTrash ? 'trashed' : ''}` }, subject),
            mailspring_exports_1.React.createElement("div", { className: "unthreaded-snippet" }, item.message.snippet || '')));
    }
    _renderGroup(group) {
        const selectedId = this.state.selected && this.state.selected.message && this.state.selected.message.id;
        const expandable = group.items.length > 1;
        const expanded = group.items.length <= 1 || !!this.state.expandedThreads[group.id];
        const visibleItems = expanded ? group.items : [group.items[0]];
        return (mailspring_exports_1.React.createElement("div", { key: group.id, className: `unthreaded-group ${expanded ? 'expanded' : ''}` },
            mailspring_exports_1.React.createElement("div", { className: `unthreaded-group-header ${expandable ? 'clickable' : 'single'}`, onClick: () => this._onGroupHeaderClick(group) },
                expandable ? (mailspring_exports_1.React.createElement("div", { className: `unthreaded-group-caret ${expanded ? 'expanded' : 'collapsed'}` })) : null,
                mailspring_exports_1.React.createElement("div", { className: "unthreaded-group-body" }, this._renderItem(group.items[0], {
                    isLast: expanded && visibleItems.length === 1,
                    onClick: () => this._onGroupHeaderClick(group),
                }))),
            visibleItems.slice(1).map((item, index) => {
                const nested = true;
                const isLast = index === visibleItems.slice(1).length - 1;
                const row = this._renderItem(item, { nested, isLast });
                return (mailspring_exports_1.React.createElement("div", { key: item.message.id, className: `unthreaded-tree-row ${selectedId === item.message.id ? 'selected' : ''}` },
                    mailspring_exports_1.React.createElement("div", { className: `unthreaded-tree-rail ${isLast ? 'last' : ''}` },
                        mailspring_exports_1.React.createElement("div", { className: "unthreaded-tree-vertical" }),
                        mailspring_exports_1.React.createElement("div", { className: "unthreaded-tree-horizontal" })),
                    mailspring_exports_1.React.createElement("div", { className: "unthreaded-tree-content" }, row)));
            })));
    }
    render() {
        if (!this.state.enabled) {
            return this._renderCore();
        }
        return (mailspring_exports_1.React.createElement("div", { className: "unthreaded-thread-list-wrap" },
            mailspring_exports_1.React.createElement("div", { className: "unthreaded-thread-list-stage" },
                mailspring_exports_1.React.createElement(mailspring_component_kit_1.ScrollRegion, { className: "unthreaded-thread-list" },
                    this.state.loading ? mailspring_exports_1.React.createElement(mailspring_component_kit_1.Spinner, { visible: true }) : null,
                    this.state.layout === 'ungrouped'
                        ? this._renderUngroupedList()
                        : this._groupedItems().map(group => this._renderGroup(group))))));
    }
}
exports.default = UnthreadedThreadList;
UnthreadedThreadList.displayName = 'UnthreadedThreadList';
UnthreadedThreadList.CoreComponent = null;
UnthreadedThreadList.containerStyles = {
    minWidth: 220,
    maxWidth: 3000,
};
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidW50aHJlYWRlZC10aHJlYWQtbGlzdC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uL3NyYy91bnRocmVhZGVkLXRocmVhZC1saXN0LmpzeCJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7OztBQUFBLDJEQUF1RztBQUN2Ryx1RUFBaUU7QUFDakUsd0VBQStDO0FBRS9DLG1EQUFtRDtBQUNuRCwwRUFBaUQ7QUFFakQsTUFBTSxFQUFFLE9BQU8sRUFBRSxHQUFHLE9BQU8sQ0FBQyxvQkFBb0IsQ0FBQyxDQUFDO0FBRWxELE1BQU0sb0JBQXFCLFNBQVEsMEJBQWU7SUFDaEQ7UUFDRSxLQUFLLEVBQUUsQ0FBQztRQW9FViwwQkFBcUIsR0FBRyxHQUFHLEVBQUU7WUFDM0IsSUFBSSwwQkFBZSxDQUFDLE9BQU8sRUFBRSxFQUFFO2dCQUM3QixJQUFJLENBQUMsa0JBQWtCLEVBQUUsQ0FBQzthQUMzQjtRQUNILENBQUMsQ0FBQztRQUVGLDhCQUF5QixHQUFHLEdBQUcsRUFBRTtZQUMvQixNQUFNLE9BQU8sR0FBRywwQkFBZSxDQUFDLE9BQU8sRUFBRSxDQUFDO1lBQzFDLE1BQU0sTUFBTSxHQUFHLDBCQUFlLENBQUMsTUFBTSxFQUFFLENBQUM7WUFFeEMsSUFBSSxPQUFPLEtBQUssSUFBSSxDQUFDLFlBQVksRUFBRTtnQkFDakMsSUFBSSxDQUFDLFlBQVksR0FBRyxPQUFPLENBQUM7Z0JBQzVCLElBQUksQ0FBQyxXQUFXLEdBQUcsTUFBTSxDQUFDO2dCQUMxQixJQUFJLE9BQU8sRUFBRTtvQkFDWCxJQUFJLENBQUMsa0JBQWtCLEVBQUUsQ0FBQztpQkFDM0I7cUJBQU07b0JBQ0wsSUFBSSxDQUFDLFVBQVUsSUFBSSxDQUFDLENBQUM7b0JBQ3JCLElBQUksQ0FBQyxpQkFBaUIsSUFBSSxDQUFDLENBQUM7b0JBQzVCLElBQUksQ0FBQyxvQkFBb0IsRUFBRSxDQUFDO29CQUM1QixJQUFJLENBQUMsb0JBQW9CLEVBQUUsQ0FBQztvQkFDNUIsSUFBSSxDQUFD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