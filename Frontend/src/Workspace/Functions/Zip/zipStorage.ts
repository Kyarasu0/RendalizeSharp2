// アップロードした zip を、ブラウザ(IndexedDB)に保存する。
// localStorage は容量が小さいので、使わない。

const DATABASE_NAME = "rendalize";
const STORE_NAME = "zip";
const RECORD_KEY = "current";

// 保存の形を変えたら、数字を上げる(古い保存は、使わずに捨てる)
export const ZIP_STORAGE_VERSION = 1;

export interface StoredZip {
  version: number;
  fileName: string;
  bytes: Uint8Array;
  // 確認が済んだ zip か(コードを含むとき、保存した端末では、確認を繰り返さない)
  isTrusted: boolean;
}

const openDatabase = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);

    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const runRequest = async <T>(
  mode: IDBTransactionMode,
  createRequest: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> => {
  const database = await openDatabase();

  try {
    return await new Promise<T>((resolve, reject) => {
      const request = createRequest(database.transaction(STORE_NAME, mode).objectStore(STORE_NAME));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    database.close();
  }
};

export const saveZip = async (stored: Omit<StoredZip, "version">): Promise<void> => {
  await runRequest("readwrite", (store) =>
    store.put({ ...stored, version: ZIP_STORAGE_VERSION }, RECORD_KEY),
  );
};

export const clearZip = async (): Promise<void> => {
  await runRequest("readwrite", (store) => store.delete(RECORD_KEY));
};

// 保存した zip を読む(ない、または古い形のときは null)
export const loadZip = async (): Promise<StoredZip | null> => {
  const stored = await runRequest<StoredZip | undefined>("readonly", (store) => store.get(RECORD_KEY));

  if (!stored || stored.version !== ZIP_STORAGE_VERSION) return null;

  return stored;
};
