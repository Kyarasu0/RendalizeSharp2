export type JsonTextResult = { ok: true; data: unknown } | { ok: false; error: string };

// JSON の文字を読む。[ ] で挟んだ中身(オブジェクトの並び)のときは、[ ] を足して読む
export const parseJsonText = (text: string): JsonTextResult => {
  try {
    return { ok: true, data: JSON.parse(text) as unknown };
  } catch {
    try {
      return { ok: true, data: JSON.parse(`[${text}]`) as unknown };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }
};
