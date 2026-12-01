import { useCallback, useEffect, useRef, useState } from "react";
import { clearEdit, loadEdit, saveEdit } from "../Editor/editStorage";

interface Options {
  // 編集を保存するキー(md や Setting ごとに違う)
  storageKey: string;
  // 元の文字(編集していないとき、これを使う)
  original: string | null;
  // 書き間違いを調べる。例外を投げると、反映せずに、理由を出す
  validate?: (text: string) => void;
  // 反映と保存を、入力が止まってから行うまでの時間(ミリ秒)
  delayMilliseconds?: number;
}

interface Snapshot {
  storageKey: string;
  // エディタに入れている文字(編集していなければ null)
  draft: string | null;
  // 画面に反映した文字
  applied: string | null;
  error: string | null;
}

export interface LiveText {
  // エディタに入れる文字
  text: string;
  // 画面に反映する文字(書き間違いのときは、直前の正しい文字)
  appliedText: string | null;
  error: string | null;
  isEdited: boolean;
  setText: (text: string) => void;
  reset: () => void;
}

const DEFAULT_DELAY_MS = 300;

// 編集中の文字を、入力が止まってから、検証して、画面に反映し、自動で保存する
export const useLiveText = ({
  storageKey,
  original,
  validate,
  delayMilliseconds = DEFAULT_DELAY_MS,
}: Options): LiveText => {
  const [stored, setStored] = useState<Snapshot | null>(null);
  const timerRef = useRef<number | null>(null);

  // 別のキー(別の md など)に変わったときは、保存された編集を読み直す
  const snapshot: Snapshot =
    stored && stored.storageKey === storageKey
      ? stored
      : (() => {
          const saved = loadEdit(storageKey);
          return { storageKey, draft: saved, applied: saved, error: null };
        })();

  // 画面を離れるときは、待っているタイマーを止める
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const setText = useCallback(
    (text: string) => {
      setStored({ ...snapshot, draft: text });

      if (timerRef.current !== null) window.clearTimeout(timerRef.current);

      timerRef.current = window.setTimeout(() => {
        try {
          validate?.(text);
          saveEdit(storageKey, text);
          setStored((current) => ({
            ...(current ?? snapshot),
            storageKey,
            draft: text,
            applied: text,
            error: null,
          }));
        } catch (error) {
          setStored((current) => ({
            ...(current ?? snapshot),
            storageKey,
            error: error instanceof Error ? error.message : String(error),
          }));
        }
      }, delayMilliseconds);
    },
    [snapshot, storageKey, validate, delayMilliseconds],
  );

  const reset = useCallback(() => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    clearEdit(storageKey);
    setStored({ storageKey, draft: null, applied: null, error: null });
  }, [storageKey]);

  const isEdited = snapshot.draft !== null;

  return {
    text: snapshot.draft ?? original ?? "",
    appliedText: isEdited ? snapshot.applied : original,
    error: snapshot.error,
    isEdited,
    setText,
    reset,
  };
};
