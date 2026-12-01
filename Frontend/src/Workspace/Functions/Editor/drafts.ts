// 新規作成した、作りかけの md の名前(file1、file2 ...)を、ブラウザ(localStorage)に覚えておく。
// 中身の文字は、エディタの自動保存(editStorage)と同じ仕組みで、名前ごとに保存される。

import { clearEdit, markdownEditKey } from "./editStorage";

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

const DRAFTS_KEY = "rendalize:drafts";
const DRAFT_PREFIX = "file";

// 新規作成したときの、最初の md(最小限の骨組み)
export const DRAFT_TEMPLATE = "setting: Standard\n===\n#+ 新しい資料\n# ここに書きます\n";

const defaultStorage = (): StorageLike | null => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

// 覚えている作りかけの名前の一覧
export const loadDraftNames = (storage: StorageLike | null = defaultStorage()): string[] => {
  try {
    const parsed: unknown = JSON.parse(storage?.getItem(DRAFTS_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((name): name is string => typeof name === "string") : [];
  } catch {
    return [];
  }
};

// まだ使っていない、次の名前(file1、file2 ...)
export const nextDraftName = (names: string[]): string => {
  for (let number = 1; ; number += 1) {
    const name = `${DRAFT_PREFIX}${number}`;
    if (!names.includes(name)) return name;
  }
};

// 新しい作りかけを作って、その名前を返す
export const createDraft = (storage: StorageLike | null = defaultStorage()): string => {
  const names = loadDraftNames(storage);
  const name = nextDraftName(names);

  try {
    storage?.setItem(DRAFTS_KEY, JSON.stringify([...names, name]));
  } catch (error) {
    console.warn("作りかけの名前を保存できませんでした", error);
  }

  return name;
};

// 作りかけを消す(名前を忘れて、保存した内容も消す。名前は、また使える)
export const deleteDraft = (name: string, storage: StorageLike | null = defaultStorage()): void => {
  try {
    storage?.setItem(DRAFTS_KEY, JSON.stringify(loadDraftNames(storage).filter((draftName) => draftName !== name)));
  } catch (error) {
    console.warn("作りかけを消せませんでした", error);
  }

  clearEdit(markdownEditKey(name));
};
