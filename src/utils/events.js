const bus = new EventTarget();
const CHANGED = 'transactions:changed';

/** Notifies listeners that a transaction was created/edited/removed. */
export function emitTransactionsChanged() {
  bus.dispatchEvent(new Event(CHANGED));
}

/**
 * Subscribes to transaction-changed notifications.
 * @param {Function} callback
 * @returns {Function} Unsubscribe function.
 */
export function onTransactionsChanged(callback) {
  bus.addEventListener(CHANGED, callback);
  return () => bus.removeEventListener(CHANGED, callback);
}
