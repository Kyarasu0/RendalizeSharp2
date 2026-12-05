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

    request.onupgradeneeded = () =>
      request.result.createObjectStore(STORE_NAME);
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
      const request = createRequest(
        database.transaction(STORE_NAME, mode).objectStore(STORE_NAME),
      );
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    database.close();
  }
};

const ZIP_KEY_PREFIX = "zip:";
const ACTIVE_KEY = "active";

const keyOf = (fileName: string): string => `${ZIP_KEY_PREFIX}${fileName}`;

// 前の形(zip を1つだけ "current" に保存)の保存を、新しい形(名前ごと)に移す
const migrateLegacy = async (): Promise<void> => {
  const legacy = await runRequest<StoredZip | undefined>("readonly", (store) =>
    store.get(RECORD_KEY),
  );
  if (!legacy) return;

  if (legacy.version === ZIP_STORAGE_VERSION) {
    await runRequest("readwrite", (store) =>
      store.put(legacy, keyOf(legacy.fileName)),
    );
    await runRequest("readwrite", (store) =>
      store.put(legacy.fileName, ACTIVE_KEY),
    );
  }

  await runRequest("readwrite", (store) => store.delete(RECORD_KEY));
};

// zip を名前で保存して、いま使う zip にする(同じ名前は、上書き)
export const saveZip = async (
  stored: Omit<StoredZip, "version">,
): Promise<void> => {
  await runRequest("readwrite", (store) =>
    store.put(
      { ...stored, version: ZIP_STORAGE_VERSION },
      keyOf(stored.fileName),
    ),
  );
  await runRequest("readwrite", (store) =>
    store.put(stored.fileName, ACTIVE_KEY),
  );
};

// 保存してある zip の名前の一覧
export const listZipNames = async (): Promise<string[]> => {
  await migrateLegacy();
  const keys = await runRequest<IDBValidKey[]>("readonly", (store) =>
    store.getAllKeys(),
  );

  return keys
    .filter(
      (key): key is string =>
        typeof key === "string" && key.startsWith(ZIP_KEY_PREFIX),
    )
    .map((key) => key.slice(ZIP_KEY_PREFIX.length))
    .sort((a, b) => a.localeCompare(b));
};

// 保存した zip を、名前で消す(いま使っている zip なら、使っている印も外す)
export const clearZip = async (fileName: string): Promise<void> => {
  await runRequest("readwrite", (store) => store.delete(keyOf(fileName)));

  const active = await runRequest<string | undefined>("readonly", (store) =>
    store.get(ACTIVE_KEY),
  );
  if (active === fileName)
    await runRequest("readwrite", (store) => store.delete(ACTIVE_KEY));
};

// 保存した zip を読む(名前がなければ、最後に使った zip。ない、または古い形のときは null)
export const loadZip = async (fileName?: string): Promise<StoredZip | null> => {
  await migrateLegacy();

  const name =
    fileName ??
    (await runRequest<string | undefined>("readonly", (store) =>
      store.get(ACTIVE_KEY),
    ));
  if (!name) return null;

  const stored = await runRequest<StoredZip | undefined>("readonly", (store) =>
    store.get(keyOf(name)),
  );
  if (!stored || stored.version !== ZIP_STORAGE_VERSION) return null;

  // 選んだ zip を、最後に使った zip にする
  if (fileName !== undefined)
    await runRequest("readwrite", (store) => store.put(fileName, ACTIVE_KEY));

  return stored;
};

// 保存した zip を、使い始めずに読む(最後に使った zip は、変えない。ない、または古い形のときは null)
export const peekZip = async (fileName: string): Promise<StoredZip | null> => {
  await migrateLegacy();

  const stored = await runRequest<StoredZip | undefined>("readonly", (store) =>
    store.get(keyOf(fileName)),
  );

  return stored && stored.version === ZIP_STORAGE_VERSION ? stored : null;
};
