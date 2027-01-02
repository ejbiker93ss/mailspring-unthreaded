"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mailspring_exports_1 = require("mailspring-exports");
const unthreaded_state_1 = __importDefault(require("./unthreaded-state"));
const VIEWS = [
    {
        id: 'threaded',
        label: 'Threaded',
        title: 'Show threaded conversations',
        icon: 'M5 2.5h6M3.5 5h9M2 7.5h12v6H2z',
    },
    {
        id: 'grouped',
        label: 'Grouped',
        title: 'Show individual emails, grouped by thread',
        icon: 'M2 3.5h12M3 6v6.5h2.5M3 8h2.5M8 8h6M8 12.5h6',
    },
    {
        id: 'ungrouped',
        label: 'Ungrouped',
        title: 'Show individual emails as a flat list',
        icon: 'M2 3.5h12M2 8h12M2 12.5h12',
    },
];
class UnthreadedToolbarToggle extends mailspring_exports_1.React.Component {
    constructor(props) {
        super(props);
        this._onChange = () => {
            this.setState({
                enabled: unthreaded_state_1.default.enabled(),
                layout: unthreaded_state_1.default.layout(),
            });
        };
        this._onSelect = id => {
            if (id !== 'threaded') {
                unthreaded_state_1.default.setLayout(id);
            }
            unthreaded_state_1.default.setEnabled(id !== 'threaded');
        };
        this.state = {
            enabled: unthreaded_state_1.default.enabled(),
            layout: unthreaded_state_1.default.layout(),
        };
    }
    componentDidMount() {
        this._unlisten = unthreaded_state_1.default.listen(this._onChange);
    }
    componentWillUnmount() {
        if (this._unlisten) {
            this._unlisten();
            this._unlisten = null;
        }
    }
    render() {
        const current = this.state.enabled ? this.state.layout : 'threaded';
        return (mailspring_exports_1.React.createElement("div", { className: "unthreaded-toolbar-stack", "data-unthreaded-toolbar-toggle": true },
            mailspring_exports_1.React.createElement("div", { className: "unthreaded-toolbar-toggle", role: "group", "aria-label": "Message list view" }, VIEWS.map(({ id, label, title, icon }) => (mailspring_exports_1.React.createElement("button", { key: id, className: `unthreaded-toolbar-chip ${id === current ? 'active' : ''}`, onClick: () => this._onSelect(id), title: title, "aria-label": label, "aria-pressed": id === current },
                mailspring_exports_1.React.createElement("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" },
                    mailspring_exports_1.React.createElement("path", { d: icon })),
                mailspring_exports_1.React.createElement("span", { className: "unthreaded-toolbar-label" }, label)))))));
    }
}
exports.default = UnthreadedToolbarToggle;
UnthreadedToolbarToggle.displayName = 'UnthreadedToolbarToggle';
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidW50aHJlYWRlZC10b29sYmFyLXRvZ2dsZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uL3NyYy91bnRocmVhZGVkLXRvb2xiYXItdG9nZ2xlLmpzeCJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOzs7OztBQUFBLDJEQUEyQztBQUUzQywwRUFBaUQ7QUFFakQsTUFBTSxLQUFLLEdBQUc7SUFDWjtRQUNFLEVBQUUsRUFBRSxVQUFVO1FBQ2QsS0FBSyxFQUFFLFVBQVU7UUFDakIsS0FBSyxFQUFFLDZCQUE2QjtRQUNwQyxJQUFJLEVBQUUsZ0NBQWdDO0tBQ3ZDO0lBQ0Q7UUFDRSxFQUFFLEVBQUUsU0FBUztRQUNiLEtBQUssRUFBRSxTQUFTO1FBQ2hCLEtBQUssRUFBRSwyQ0FBMkM7UUFDbEQsSUFBSSxFQUFFLDhDQUE4QztLQUNyRDtJQUNEO1FBQ0UsRUFBRSxFQUFFLFdBQVc7UUFDZixLQUFLLEVBQUUsV0FBVztRQUNsQixLQUFLLEVBQUUsdUNBQXVDO1FBQzlDLElBQUksRUFBRSw0QkFBNEI7S0FDbkM7Q0FDRixDQUFDO0FBRUYsTUFBcUIsdUJBQXdCLFNBQVEsMEJBQUssQ0FBQyxTQUFTO0lBR2xFLFlBQVksS0FBSztRQUNmLEtBQUssQ0FBQyxLQUFLLENBQUMsQ0FBQztRQWtCZixjQUFTLEdBQUcsR0FBRyxFQUFFO1lBQ2YsSUFBSSxDQUFDLFFBQVEsQ0FBQztnQkFDWixPQUFPLEVBQUUsMEJBQWUsQ0FBQyxPQUFPLEVBQUU7Z0JBQ2xDLE1BQU0sRUFBRSwwQkFBZSxDQUFDLE1BQU0sRUFBRTthQUNqQyxDQUFDLENBQUM7UUFDTCxDQUFDLENBQUM7UUFFRixjQUFTLEdBQUcsRUFBRSxDQUFDLEVBQUU7WUFDZixJQUFJLEVBQUUsS0FBSyxVQUFVLEVBQUU7Z0JBQ3JCLDBCQUFlLENBQUMsU0FBUyxDQUFDLEVBQUUsQ0FBQyxDQUFDO2FBQy9CO1lBQ0QsMEJBQWUsQ0FBQyxVQUFVLENBQUMsRUFBRSxLQUFLLFVBQVUsQ0FBQyxDQUFDO1FBQ2hELENBQUMsQ0FBQztRQTdCQSxJQUFJLENBQUMsS0FBSyxHQUFHO1lBQ1gsT0FBTyxFQUFFLDBCQUFlLENBQUMsT0FBTyxFQUFFO1lBQ2xDLE1BQU0sRUFBRSwwQkFBZSxDQUFDLE1BQU0sRUFBRTtTQUNqQyxDQUFDO0lBQ0osQ0FBQztJQUVELGlCQUFpQjtRQUNmLElBQUksQ0FBQyxTQUFTLEdBQUcsMEJBQWUsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyxDQUFDO0lBQzFELENBQUM7SUFFRCxvQkFBb0I7UUFDbEIsSUFBSSxJQUFJLENBQUMsU0FBUyxFQUFFO1lBQ2xCLElBQUksQ0FBQyxTQUFTLEVBQUUsQ0FBQztZQUNqQixJQUFJLENBQUMsU0FBUyxHQUFHLElBQUksQ0FBQztTQUN2QjtJQUNILENBQUM7SUFnQkQsTUFBTTtRQUNKLE1BQU0sT0FBTyxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDO1FBRXBFLE9BQU8sQ0FDTCxrREFBSyxTQUFTLEVBQUMsMEJBQTBCO1lBQ3ZDLGtEQUFLLFNBQVMsRUFBQywyQkFBMkIsRUFBQyxJQUFJLEVBQUMsT0FBTyxnQkFBWSxtQkFBbUIsSUFDbkYsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDLEVBQUUsRUFBRSxFQUFFLEtBQUssRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLEVBQUUsRUFBRSxDQUFDLENBQ3pDLHFEQUNFLEdBQUcsRUFBRSxFQUFFLEVBQ1AsU0FBUyxFQUFFLDJCQUEyQixFQUFFLEtBQUssT0FBTyxDQUFDLENBQUMsQ0FBQyxRQUFRLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxFQUN0RSxPQUFPLEVBQUUsR0FBRyxFQUFFLENBQUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyxFQUFFLENBQUMsRUFDakMsS0FBSyxFQUFFLEtBQUssZ0JBQ0EsS0FBSyxrQkFDSCxFQUFFLEtBQUssT0FBTztnQkFFNUIsa0RBQUssT0FBTyxFQUFDLFdBQVcsaUJBQWEsTUFBTTtvQkFDekMsbURBQU0sQ0FBQyxFQUFFLElBQUksR0FBSSxDQUNiO2dCQUNOLG1EQUFNLFNBQVMsRUFBQywwQkFBMEIsSUFBRSxLQUFLLENBQVEsQ0FDbEQsQ0FDVixDQUFDLENBQ0UsQ0FDRixDQUNQLENBQUM7SUFDSixDQUFDOztBQTVESCwwQ0E2REM7QUE1RFEsbUNBQVcsR0FBRyx5QkFBeUIsQ0FBQyJ9