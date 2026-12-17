// IndexedDB persistence layer for Card Dash Catalog.
// The live app remains unchanged until this module is integrated and tested.
const DATABASE_NAME = 'card-dash-catalog-sandbox';
const STORE = 'inventory';
const LEGACY_KEY = 'carddash-sandbox-v1';

export function openInventoryDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Close other Card Dash tabs and retry.'));
  });
}

function transact(database, mode, operation) {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE, mode);
    const store = transaction.objectStore(STORE);
    const request = operation(store);
    let value;
    request.onsuccess = () => { value = request.result; };
    request.onerror = () => reject(request.error);
    transaction.oncomplete = () => resolve(value);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error || new Error('Transaction aborted'));
  });
}

export async function readInventory(database) {
  return (await transact(database, 'readonly', store => store.get('current'))) ?? null;
}

export async function writeInventory(database, inventory) {
  if (!inventory || !Array.isArray(inventory.collections) || !Array.isArray(inventory.cards)) {
    throw new TypeError('Invalid inventory');
  }
  await transact(database, 'readwrite', store => store.put(inventory, 'current'));
}

export async function migrateLegacyInventory(database) {
  const existing = await readInventory(database);
  if (existing) return existing;
  const raw = localStorage.getItem(LEGACY_KEY);
  if (!raw) return { collections: [], cards: [] };
  const legacy = JSON.parse(raw);
  await writeInventory(database, legacy);
  // Keep the legacy data intact as a fallback until the user verifies the migration.
  return legacy;
}
