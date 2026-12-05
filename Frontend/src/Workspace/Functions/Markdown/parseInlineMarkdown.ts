export type InlineToken =
  | { kind: "text"; text: string }
  | { kind: "code"; text: string }
  | { kind: "image"; src: string; alt: string }
  | { kind: "bold" | "italic" | "delete"; children: InlineToken[] }
  | { kind: "link"; href: string; children: InlineToken[] };

// 開いてよいリンク(javascript: などは開かない)
const SAFE_HREF = /^(https?:|mailto:|#|\/|\.\.?\/)/i;
const LINK = /^\[([^\]]+)\]\(([^)\s]+)\)/;
const IMAGE = /^!\[([^\]]*)\]\(([^)\s]+)\)/;
// 画像として読んでよい場所(https の URL と、zip の中のファイルのような、名前だけの指定)
const SAFE_SRC = /^(https?:\/\/|(?![a-z][a-z0-9+.-]*:))/i;
const ESCAPABLE = "*`[~\\";

const DELIMITERS: { open: string; kind: "bold" | "italic" | "delete" }[] = [
  { open: "**", kind: "bold" },
  { open: "~~", kind: "delete" },
  { open: "*", kind: "italic" },
];

// 文中の **太字**、*斜体*、~~取り消し~~、`コード`、[リンク](URL) だけを読む(見出しやリストは読まない)
export const parseInlineMarkdown = (text: string): InlineToken[] => {
  const tokens: InlineToken[] = [];
  let buffer = "";
  let index = 0;

  const flushBuffer = () => {
    if (buffer !== "") tokens.push({ kind: "text", text: buffer });
    buffer = "";
  };

  while (index < text.length) {
    const character = text[index];

    // \ で、記号をただの文字にする
    if (character === "\\" && ESCAPABLE.includes(text[index + 1] ?? "")) {
      buffer += text[index + 1];
      index += 2;
      continue;
    }

    // `コード`
    if (character === "`") {
      const closeIndex = text.indexOf("`", index + 1);
      if (closeIndex > index + 1) {
        flushBuffer();
        tokens.push({ kind: "code", text: text.slice(index + 1, closeIndex) });
        index = closeIndex + 1;
        continue;
      }
    }

    // ![説明](画像の場所)
    if (character === "!") {
      const imageMatch = text.slice(index).match(IMAGE);
      if (imageMatch) {
        flushBuffer();
        if (SAFE_SRC.test(imageMatch[2])) {
          tokens.push({ kind: "image", src: imageMatch[2], alt: imageMatch[1] });
        } else {
          tokens.push({ kind: "text", text: imageMatch[1] });
        }
        index += imageMatch[0].length;
        continue;
      }
    }

    // [リンク](URL)
    if (character === "[") {
      const linkMatch = text.slice(index).match(LINK);
      if (linkMatch) {
        flushBuffer();
        const children = parseInlineMarkdown(linkMatch[1]);
        if (SAFE_HREF.test(linkMatch[2])) {
          tokens.push({ kind: "link", href: linkMatch[2], children });
        } else {
          tokens.push(...children);
        }
        index += linkMatch[0].length;
        continue;
      }
    }

    // **太字**、~~取り消し~~、*斜体*
    const delimiter = DELIMITERS.find((candidate) => text.startsWith(candidate.open, index));
    if (delimiter) {
      const contentStart = index + delimiter.open.length;
      const closeIndex = text.indexOf(delimiter.open, contentStart);
      const inner = closeIndex > 0 ? text.slice(contentStart, closeIndex) : "";

      // 中身が空のとき、前後に空白があるときは、記号として扱わない
      if (inner !== "" && !/^\s/.test(inner) && !/\s$/.test(inner)) {
        flushBuffer();
        tokens.push({ kind: delimiter.kind, children: parseInlineMarkdown(inner) });
        index = closeIndex + delimiter.open.length;
        continue;
      }
    }

    buffer += character;
    index++;
  }

  flushBuffer();
  return tokens;
};

const EMPHASIS = /^(\*\*|~~|\*)(?!\s)[^\n]*?(?<!\s)\1/;
const INLINE_CODE = /^`[^`\n]+`/;

// 位置から、md の記法(リンク、画像、太字、斜体、取り消し、コード)が始まっているか
export const startsWithMarkdownSyntax = (text: string, index: number): boolean => {
  const rest = text.slice(index);

  return IMAGE.test(rest) || LINK.test(rest) || INLINE_CODE.test(rest) || EMPHASIS.test(rest);
};
