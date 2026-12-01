// エディタで編集した md と Setting を、ブラウザに自動で保存する(元のファイルは書き換えない)

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

const KEY_PREFIX = "rendalize:edit:";

// localStorage が使えないとき(プライベートモードなど)は、保存しない
const defaultStorage = (): StorageLike | null => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

export const markdownEditKey = (scope: string): string => `md:${scope}`;
export const settingEditKey = (settingName: string): string => `setting:${settingName}`;

// 中身が空の編集は、編集として扱わない(空のまま復元されて、画面もエディタも白紙になるのを防ぐ)
const isBlank = (text: string): boolean => text.trim() === "";

export const loadEdit = (key: string, storage: StorageLike | null = defaultStorage()): string | null => {
  try {
    const saved = storage?.getItem(KEY_PREFIX + key) ?? null;
    return saved === null || isBlank(saved) ? null : saved;
  } catch {
    return null;
  }
};

export const saveEdit = (key: string, text: string, storage: StorageLike | null = defaultStorage()): void => {
  try {
    if (isBlank(text)) {
      storage?.removeItem(KEY_PREFIX + key);
      return;
    }

    storage?.setItem(KEY_PREFIX + key, text);
  } catch (error) {
    // 容量がいっぱいなどで保存できなくても、編集は続けられる
    console.warn("編集を保存できませんでした", error);
  }
};

export const clearEdit = (key: string, storage: StorageLike | null = defaultStorage()): void => {
  try {
    storage?.removeItem(KEY_PREFIX + key);
  } catch {
    // 消せなくても、困らない
  }
};

// 名前の先頭が同じ編集を、まとめて消す(zip をクリアするとき、その zip の編集を消す)
export const clearEditsWithPrefix = (keyPrefix: string): void => {
  try {
    const storage = window.localStorage;
    const targets: string[] = [];

    for (let index = 0; index < storage.length; index += 1) {
      const name = storage.key(index);
      if (name !== null && name.startsWith(KEY_PREFIX + keyPrefix)) targets.push(name);
    }

    targets.forEach((name) => storage.removeItem(name));
  } catch {
    // 消せなくても、困らない
  }
};
