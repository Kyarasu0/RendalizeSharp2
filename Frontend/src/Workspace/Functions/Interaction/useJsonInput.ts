import { parseJsonText } from "../Markdown/parseJsonText";
import { useJson } from "./useJson";
import type { JsonResult } from "./useJson";

// json= の指定か、wrap で挟んだ中身から、JSON を読む。
// 中身が JSON(配列か、オブジェクトの並び)ならそのまま読む。ファイルの名前なら、そのファイルを読む
export const useJsonInput = (src: string | undefined, text: string): JsonResult => {
  const trimmed = text.trim();
  const inline = src === undefined && /^[[{]/.test(trimmed) ? parseJsonText(trimmed) : null;
  const fileResult = useJson(src ?? (inline === null && trimmed !== "" ? trimmed : undefined));

  if (inline !== null) return inline.ok ? { data: inline.data, isDone: true, error: null } : { data: null, isDone: true, error: inline.error };

  return fileResult;
};
