import { useEffect, useRef } from "react";
import type { RefObject } from "react";

// 最新の値を、ref に入れておく(タイマーなどから、常に最新の関数を呼ぶため)
export const useLatest = <T,>(value: T): RefObject<T> => {
  const ref = useRef(value);

  useEffect(() => {
    ref.current = value;
  }, [value]);

  return ref;
};
