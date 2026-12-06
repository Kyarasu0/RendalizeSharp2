import { parseSetting } from "../Setting/parseSetting";
import type { HighlightSyntax } from "./analyzeMarkdown";

// Setting の文章から、色をつける記号(行頭の記号と、挟む記号)を取り出す。
// Setting が読めないとき(書いている途中など)は、null(標準の記号を使う)
export const syntaxFromSetting = (settingText: string): HighlightSyntax | null => {
  try {
    const setting = parseSetting(settingText);

    return {
      lineMarkers: setting.lineRules.map((rule) => rule.marker.trim()),
      wrapDelimiters: setting.wrapRules.flatMap((rule) => [rule.open, rule.close]),
    };
  } catch {
    return null;
  }
};
