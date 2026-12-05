// 記号の対応先に書ける、HTML のタグ(コンポーネントの名前と同じ名前のときは、コンポーネントを先に使う)
export const HTML_TAGS = new Set([
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "div",
  "span",
  "blockquote",
  "pre",
  "code",
  "strong",
  "em",
  "small",
  "mark",
  "ul",
  "ol",
]);

// 項目(group でまとめた行)を、li で包むタグ
export const LIST_TAGS = new Set(["ul", "ol"]);
