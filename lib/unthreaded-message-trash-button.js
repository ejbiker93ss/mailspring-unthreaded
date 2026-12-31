"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mailspring_exports_1 = require("mailspring-exports");
const mailspring_component_kit_1 = require("mailspring-component-kit");
const message_trash_1 = require("./message-trash");
class UnthreadedMessageTrashButton extends mailspring_exports_1.React.Component {
    constructor() {
        super(...arguments);
        this.state = {
            deleting: false,
        };
        this._trashSingleMessage = async (event) => {
            if (event) {
                event.stopPropagation();
            }
            const { message } = this.props;
            const trash = mailspring_exports_1.CategoryStore.getTrashCategory(message.accountId);
            if (!trash || this._inTrashFolder() || this.state.deleting) {
                return;
            }
            this.setState({ deleting: true });
            try {
                const task = new mailspring_exports_1.ChangeFolderTask({
                    folder: trash,
                    messages: [message],
                    source: 'mailspring-unthreaded: Message Trash Button',
                });
                const baseToJSON = task.toJSON.bind(task);
                task.toJSON = () => {
                    const json = baseToJSON();
                    if (Array.isArray(json.threadIds) && json.threadIds.length === 0) {
                        delete json.threadIds;
                    }
                    if (Array.isArray(json.messageIds) && json.messageIds.length === 0) {
                        delete json.messageIds;
                    }
                    return json;
                };
                mailspring_exports_1.Actions.queueTask(task);
                await mailspring_exports_1.TaskQueue.waitForPerformLocal(task);
                if (AppEnv && AppEnv.mailsyncBridge && AppEnv.mailsyncBridge.sendSyncMailNow) {
                    AppEnv.mailsyncBridge.sendSyncMailNow();
                }
            }
            finally {
                this.setState({ deleting: false });
            }
        };
    }
    _inTrashFolder() {
        return message_trash_1.isMessageInTrash(this.props.message);
    }
    render() {
        const inTrash = this._inTrashFolder();
        const { deleting } = this.state;
        return (mailspring_exports_1.React.createElement("button", { className: "btn btn-toolbar unthreaded-message-trash-btn", disabled: inTrash || deleting, onClick: this._trashSingleMessage, onMouseDown: event => event.stopPropagation(), title: inTrash ? 'Message is in Trash / Deleted Items' : 'Move this message to Trash', type: "button" },
            mailspring_exports_1.React.createElement(mailspring_component_kit_1.RetinaImg, { name: "toolbar-trash.png", mode: mailspring_component_kit_1.RetinaImg.Mode.ContentIsMask })));
    }
}
exports.default = UnthreadedMessageTrashButton;
UnthreadedMessageTrashButton.displayName = 'UnthreadedMessageTrashButton';
UnthreadedMessageTrashButton.propTypes = {
    message: mailspring_exports_1.PropTypes.object.isRequired,
};
UnthreadedMessageTrashButton.containerStyles = {
    display: 'inline-flex',
    alignItems: 'center',
    marginLeft: 6,
    marginRight: 6,
};
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidW50aHJlYWRlZC1tZXNzYWdlLXRyYXNoLWJ1dHRvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uL3NyYy91bnRocmVhZGVkLW1lc3NhZ2UtdHJhc2gtYnV0dG9uLmpzeCJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOztBQUFBLDJEQU80QjtBQUM1Qix1RUFBcUQ7QUFFckQsbURBQW1EO0FBRW5ELE1BQXFCLDRCQUE2QixTQUFRLDBCQUFLLENBQUMsU0FBUztJQUF6RTs7UUFjRSxVQUFLLEdBQUc7WUFDTixRQUFRLEVBQUUsS0FBSztTQUNoQixDQUFDO1FBTUYsd0JBQW1CLEdBQUcsS0FBSyxFQUFDLEtBQUssRUFBQyxFQUFFO1lBQ2xDLElBQUksS0FBSyxFQUFFO2dCQUNULEtBQUssQ0FBQyxlQUFlLEVBQUUsQ0FBQzthQUN6QjtZQUVELE1BQU0sRUFBRSxPQUFPLEVBQUUsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDO1lBQy9CLE1BQU0sS0FBSyxHQUFHLGtDQUFhLENBQUMsZ0JBQWdCLENBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxDQUFDO1lBQ2hFLElBQUksQ0FBQyxLQUFLLElBQUksSUFBSSxDQUFDLGNBQWMsRUFBRSxJQUFJLElBQUksQ0FBQyxLQUFLLENBQUMsUUFBUSxFQUFFO2dCQUMxRCxPQUFPO2FBQ1I7WUFFRCxJQUFJLENBQUMsUUFBUSxDQUFDLEVBQUUsUUFBUSxFQUFFLElBQUksRUFBRSxDQUFDLENBQUM7WUFFbEMsSUFBSTtnQkFDRixNQUFNLElBQUksR0FBRyxJQUFJLHFDQUFnQixDQUFDO29CQUNoQyxNQUFNLEVBQUUsS0FBSztvQkFDYixRQUFRLEVBQUUsQ0FBQyxPQUFPLENBQUM7b0JBQ25CLE1BQU0sRUFBRSw2Q0FBNkM7aUJBQ3RELENBQUMsQ0FBQztnQkFFSCxNQUFNLFVBQVUsR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsQ0FBQztnQkFDMUMsSUFBSSxDQUFDLE1BQU0sR0FBRyxHQUFHLEVBQUU7b0JBQ2pCLE1BQU0sSUFBSSxHQUFHLFVBQVUsRUFBRSxDQUFDO29CQUMxQixJQUFJLEtBQUssQ0FBQyxPQUFPLENBQUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyxJQUFJLElBQUksQ0FBQyxTQUFTLENBQUMsTUFBTSxLQUFLLENBQUMsRUFBRTt3QkFDaEUsT0FBTyxJQUFJLENBQUMsU0FBUyxDQUFDO3FCQUN2QjtvQkFDRCxJQUFJLEtBQUssQ0FBQyxPQUFPLENBQUMsSUFBSSxDQUFDLFVBQVUsQ0FBQyxJQUFJLElBQUksQ0FBQyxVQUFVLENBQUMsTUFBTSxLQUFLLENBQUMsRUFBRTt3QkFDbEUsT0FBTyxJQUFJLENBQUMsVUFBVSxDQUFDO3FCQUN4QjtvQkFDRCxPQUFPLElBQUksQ0FBQztnQkFDZCxDQUFDLENBQUM7Z0JBRUYsNEJBQU8sQ0FBQyxTQUFTLENBQUMsSUFBSSxDQUFDLENBQUM7Z0JBQ3hCLE1BQU0sOEJBQVMsQ0FBQyxtQkFBbUIsQ0FBQyxJQUFJLENBQUMsQ0FBQztnQkFDMUMsSUFBSSxNQUFNLElBQUksTUFBTSxDQUFDLGNBQWMsSUFBSSxNQUFNLENBQUMsY0FBYyxDQUFDLGVBQWUsRUFBRTtvQkFDNUUsTUFBTSxDQUFDLGNBQWMsQ0FBQyxlQUFlLEVBQUUsQ0FBQztpQkFDekM7YUFDRjtvQkFBUztnQkFDUixJQUFJLENBQUMsUUFBUSxDQUFDLEVBQUUsUUFBUSxFQUFFLEtBQUssRUFBRSxDQUFDLENBQUM7YUFDcEM7UUFDSCxDQUFDLENBQUM7SUFtQkosQ0FBQztJQS9EQyxjQUFjO1FBQ1osT0FBTyxnQ0FBZ0IsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxDQUFDO0lBQzlDLENBQUM7SUE0Q0QsTUFBTTtRQUNKLE1BQU0sT0FBTyxHQUFHLElBQUksQ0FBQyxjQUFjLEVBQUUsQ0FBQztRQUN0QyxNQUFNLEVBQUUsUUFBUSxFQUFFLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQztRQUVoQyxPQUFPLENBQ0wscURBQ0UsU0FBUyxFQUFDLDhDQUE4QyxFQUN4RCxRQUFRLEVBQUUsT0FBTyxJQUFJLFFBQVEsRUFDN0IsT0FBTyxFQUFFLElBQUksQ0FBQyxtQkFBbUIsRUFDakMsV0FBVyxFQUFFLEtBQUssQ0FBQyxFQUFFLENBQUMsS0FBSyxDQUFDLGVBQWUsRUFBRSxFQUM3QyxLQUFLLEVBQUUsT0FBTyxDQUFDLENBQUMsQ0FBQyxxQ0FBcUMsQ0FBQyxDQUFDLENBQUMsNEJBQTRCLEVBQ3JGLElBQUksRUFBQyxRQUFRO1lBRWIseUNBQUMsb0NBQVMsSUFBQyxJQUFJLEVBQUMsbUJBQW1CLEVBQUMsSUFBSSxFQUFFLG9DQUFTLENBQUMsSUFBSSxDQUFDLGFBQWEsR0FBSSxDQUNuRSxDQUNWLENBQUM7SUFDSixDQUFDOztBQWhGSCwrQ0FpRkM7QUFoRlEsd0NBQVcsR0FBRyw4QkFBOEIsQ0FBQztBQUU3QyxzQ0FBUyxHQUFHO0lBQ2pCLE9BQU8sRUFBRSw4QkFBUyxDQUFDLE1BQU0sQ0FBQyxVQUFVO0NBQ3JDLENBQUM7QUFFSyw0Q0FBZSxHQUFHO0lBQ3ZCLE9BQU8sRUFBRSxhQUFhO0lBQ3RCLFVBQVUsRUFBRSxRQUFRO0lBQ3BCLFVBQVUsRUFBRSxDQUFDO0lBQ2IsV0FBVyxFQUFFLENBQUM7Q0FDZixDQUFDIn0=