import { CategoryStore } from 'mailspring-exports';

// Mailspring 1.26 replaced `message.folder` with `message.folders`, a map with one key per
// folder the message has a copy in. Earlier versions only have `message.folder`.
function folderIds(message) {
  if (message.folders) {
    return Object.keys(message.folders);
  }
  return message.folder ? [message.folder.id] : [];
}

// True if every copy of the message is in the trash.
export function isMessageInTrash(message) {
  const trash = CategoryStore.getTrashCategory(message.accountId);
  if (!trash) {
    return false;
  }

  const ids = folderIds(message);
  return ids.length > 0 && ids.every(id => id === trash.id);
}
