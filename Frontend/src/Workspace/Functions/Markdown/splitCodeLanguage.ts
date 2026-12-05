const LANGUAGE_NAME = /^[\w+#.-]+$/;

// ``` の直後の行が言語の名前(js、tsx など)のとき、言語とコードに分ける。コードの最後の改行は外す
export const splitCodeLanguage = (text: string): { language: string | null; code: string } => {
  const newlineIndex = text.indexOf("\n");
  const firstLine = newlineIndex >= 0 ? text.slice(0, newlineIndex).trim() : "";
  const hasLanguage = LANGUAGE_NAME.test(firstLine);
  const body = hasLanguage || (newlineIndex >= 0 && firstLine === "") ? text.slice(newlineIndex + 1) : text;

  return { language: hasLanguage ? firstLine : null, code: body.replace(/\n$/, "") };
};
