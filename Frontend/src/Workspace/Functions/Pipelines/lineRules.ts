import type { LineRule } from "../../../Core/Types";

const TABLE_MARKER = "| ";

export interface LineMatch {
  rule: LineRule;
  rest: string;
}

// 行の先頭が、記号 + 空白のとき、その規則と残りの内容を返す(rules は、長い記号を先に並べる)
export const matchLineRule = (line: string, rules: LineRule[]): LineMatch | null => {
  for (const rule of rules) {
    // 表の記号「|」は、区切りの行(|---|---|)のように、あとに空白がなくても使う
    const markerLength = rule.marker === TABLE_MARKER && line.startsWith("|") ? 1 : rule.marker.length;
    if (!line.startsWith(rule.marker) && markerLength !== 1) continue;

    const rest = line.slice(markerLength);
    if (rest.trim() === "") continue;

    return { rule, rest };
  }

  return null;
};

// 行頭の記号の前に \ があるとき、\ を外した行を返す(\# 見出し → # 見出し)
export const unescapeLineMarker = (line: string, rules: LineRule[]): string | null => {
  if (!line.startsWith("\\")) return null;

  const unescaped = line.slice(1);
  const isMarkerLine = rules.some((rule) => unescaped.startsWith(rule.marker));

  return isMarkerLine ? unescaped : null;
};
