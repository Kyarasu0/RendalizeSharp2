// ===== 引数 =====

// 名前つきの引数(color=red など)
export type Props = Record<string, string>;

// ===== md を読んだ結果 =====

// ページの配置(\Layout(columns, 30%, 70%) の columns と、比率)
export interface PageLayout {
  name: string;
  ratios: string[];
  // 名前つきの引数(title=hidden など)
  options: Props;
}

// 領域(`---` で区切られた1区画)
export interface Region {
  cardName: string | null;
  cardProps: Props;
  content: string;
}

export interface Page {
  title: string | null;
  layout: PageLayout | null;
  // ページごとの設定(\Page(title=hidden) など)
  options: Props;
  regions: Region[];
}

export interface ParsedMarkdown {
  meta: Record<string, string>;
  pages: Page[];
}

// ===== Pipeline の結果 =====

export interface TextNode {
  kind: "text";
  text: string;
}

export interface ComponentNode {
  kind: "component";
  name: string;
  props: Props;
  // 1つの内容(見出し、マーカーなど)
  children: ContentNode[];
  // 行頭型の記号でまとめた、複数の行(リストなど)
  items: ContentNode[][] | null;
}

export type ContentNode = TextNode | ComponentNode;

// ===== Setting =====

export interface LineRule {
  marker: string;
  // 対応先のタグ(h1 などの HTML のタグでも、CheckList などのコンポーネントの名前でもよい)
  component: string;
  group: boolean;
  // 記号ごとに決める引数(icon=Rocket など)
  props: Props;
}

export interface WrapRule {
  open: string;
  close: string;
  component: string;
  props: Props;
  // 行の先頭から始まって、複数行にまたがる挟み型(コードブロック、年表、一覧)。中の文字は、変換せずに渡す
  block: boolean;
  // 文章の途中の挟み型でも、中の文字を変換せずに渡す(数式など。block は、いつも変換しない)
  isRaw?: boolean;
}

export interface Setting {
  name: string;
  theme: Record<string, string>;
  slide: Record<string, string>;
  page: Record<string, string>;
  keys: Record<string, string>;
  lineRules: LineRule[];
  wrapRules: WrapRule[];
}

// ===== パレット =====

// 名前 → 値(色、フォント、文字サイズ)
export type Palette = Record<string, string>;
