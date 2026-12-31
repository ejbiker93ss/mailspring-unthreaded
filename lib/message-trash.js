"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mailspring_exports_1 = require("mailspring-exports");
// Mailspring 1.26 replaced `message.folder` with `message.folders`, a map with one key per
// folder the message has a copy in. Earlier versions only have `message.folder`.
function folderIds(message) {
    if (message.folders) {
        return Object.keys(message.folders);
    }
    return message.folder ? [message.folder.id] : [];
}
// True if every copy of the message is in the trash.
function isMessageInTrash(message) {
    const trash = mailspring_exports_1.CategoryStore.getTrashCategory(message.accountId);
    if (!trash) {
        return false;
    }
    const ids = folderIds(message);
    return ids.length > 0 && ids.every(id => id === trash.id);
}
exports.isMessageInTrash = isMessageInTrash;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWVzc2FnZS10cmFzaC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uL3NyYy9tZXNzYWdlLXRyYXNoLmpzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7O0FBQUEsMkRBQW1EO0FBRW5ELDJGQUEyRjtBQUMzRixpRkFBaUY7QUFDakYsU0FBUyxTQUFTLENBQUMsT0FBTztJQUN4QixJQUFJLE9BQU8sQ0FBQyxPQUFPLEVBQUU7UUFDbkIsT0FBTyxNQUFNLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxPQUFPLENBQUMsQ0FBQztLQUNyQztJQUNELE9BQU8sT0FBTyxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7QUFDbkQsQ0FBQztBQUVELHFEQUFxRDtBQUNyRCxTQUFnQixnQkFBZ0IsQ0FBQyxPQUFPO0lBQ3RDLE1BQU0sS0FBSyxHQUFHLGtDQUFhLENBQUMsZ0JBQWdCLENBQUMsT0FBTyxDQUFDLFNBQVMsQ0FBQyxDQUFDO0lBQ2hFLElBQUksQ0FBQyxLQUFLLEVBQUU7UUFDVixPQUFPLEtBQUssQ0FBQztLQUNkO0lBRUQsTUFBTSxHQUFHLEdBQUcsU0FBUyxDQUFDLE9BQU8sQ0FBQyxDQUFDO0lBQy9CLE9BQU8sR0FBRyxDQUFDLE1BQU0sR0FBRyxDQUFDLElBQUksR0FBRyxDQUFDLEtBQUssQ0FBQyxFQUFFLENBQUMsRUFBRSxDQUFDLEVBQUUsS0FBSyxLQUFLLENBQUMsRUFBRSxDQUFDLENBQUM7QUFDNUQsQ0FBQztBQVJELDRDQVFDIn0=