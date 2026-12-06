import { RangeSetBuilder } from "@codemirror/state";
import type { Extension } from "@codemirror/state";
import { Decoration, EditorView, ViewPlugin } from "@codemirror/view";
import type { DecorationSet, ViewUpdate } from "@codemirror/view";
import { analyzeMarkdown } from "./analyzeMarkdown";
import type { HighlightSyntax } from "./analyzeMarkdown";

interface Options {
  // === で、ページごとのブロックに分けて見せるか(md では true、Setting では false)
  shouldSplitPages: boolean;
  // 色をつける記号(Setting で決めたもの。なければ、標準の記号)
  syntax?: HighlightSyntax;
}

const tokenDecorations = {
  heading: Decoration.mark({ class: "cm-rz-heading" }),
  call: Decoration.mark({ class: "cm-rz-call" }),
  args: Decoration.mark({ class: "cm-rz-args" }),
  brace: Decoration.mark({ class: "cm-rz-brace" }),
  listMarker: Decoration.mark({ class: "cm-rz-listMarker" }),
  wrap: Decoration.mark({ class: "cm-rz-wrap" }),
  code: Decoration.mark({ class: "cm-rz-code" }),
  escape: Decoration.mark({ class: "cm-rz-escape" }),
  image: Decoration.mark({ class: "cm-rz-image" }),
  pipe: Decoration.mark({ class: "cm-rz-pipe" }),
  metaKey: Decoration.mark({ class: "cm-rz-metaKey" }),
};

const buildDecorations = (view: EditorView, options: Options): DecorationSet => {
  const text = view.state.doc.toString();
  const infos = analyzeMarkdown(text, options);
  const hasPageBreak = infos.some((info) => info.kind === "pageBreak");
  const builder = new RangeSetBuilder<Decoration>();

  infos.forEach((info, index) => {
    const line = view.state.doc.line(index + 1);
    const classes: string[] = [];

    if (options.shouldSplitPages && hasPageBreak) {
      // === の行は、そのあとに続くページの色(左の棒と、同じ色)にする
      if (info.kind === "pageBreak") classes.push("cm-rz-pageBreak", info.page % 2 === 1 ? "cm-rz-pageOdd" : "cm-rz-pageEven");
      else if (info.page === 0) classes.push("cm-rz-metaBlock");
      else classes.push(info.page % 2 === 1 ? "cm-rz-pageOdd" : "cm-rz-pageEven");
    }

    if (info.kind === "regionBreak") classes.push("cm-rz-regionBreak");

    // ページの中の行は、領域の四角の中(右の枠線をつける)
    if (options.shouldSplitPages && hasPageBreak && info.page > 0 && info.kind !== "pageBreak" && info.kind !== "regionBreak") {
      classes.push("cm-rz-inRegion");
    }

    if (classes.length > 0) {
      builder.add(
        line.from,
        line.from,
        Decoration.line({ class: classes.join(" "), attributes: { "data-page": String(info.page) } }),
      );
    }

    const tokens = [...info.tokens].sort((a, b) => a.from - b.from || b.to - a.to);
    for (const token of tokens) {
      builder.add(line.from + token.from, line.from + token.to, tokenDecorations[token.type]);
    }
  });

  return builder.finish();
};

const highlightTheme = EditorView.baseTheme({
  ".cm-rz-heading": { color: "var(--color-primary)", fontWeight: "700" },
  ".cm-rz-call": { color: "var(--color-primary)", fontWeight: "700" },
  ".cm-rz-args": { color: "var(--color-accent)" },
  ".cm-rz-brace": { color: "var(--color-accent)", fontWeight: "700" },
  ".cm-rz-listMarker": { color: "var(--color-accent)", fontWeight: "700" },
  ".cm-rz-wrap": {
    color: "var(--color-primary)",
    backgroundColor: "color-mix(in srgb, var(--color-primary) 14%, transparent)",
    borderRadius: "0.2em",
  },
  ".cm-rz-code": {
    color: "var(--color-text-muted)",
    backgroundColor: "var(--color-surface-muted)",
    borderRadius: "0.2em",
  },
  ".cm-rz-escape": { color: "var(--color-text-muted)" },
  ".cm-rz-image": { color: "var(--color-accent)" },
  ".cm-rz-pipe": { color: "var(--color-accent)", fontWeight: "700" },
  ".cm-rz-metaKey": { color: "var(--color-primary)", fontWeight: "600" },

  // ページごとのブロック(1ページずつ、帯の色を変える)
  ".cm-rz-metaBlock": {
    backgroundColor: "var(--color-surface-muted)",
  },
  // ページの色は、背景ではなく、左の棒の色だけ(奇数ページと偶数ページで、色を変える)
  ".cm-rz-pageOdd": { "--rz-color": "var(--color-primary)", "--rz-bar": "color-mix(in srgb, var(--color-primary) 80%, transparent)" },
  ".cm-rz-pageEven": { "--rz-color": "var(--color-accent)", "--rz-bar": "color-mix(in srgb, var(--color-accent) 80%, transparent)" },
  ".cm-rz-pageBreak": {
    color: "var(--rz-color)",
    fontWeight: "700",
    backgroundColor: "color-mix(in srgb, var(--rz-color) 18%, transparent)",
    borderTop: "1px solid var(--color-border)",
    paddingTop: "0.3em",
    paddingBottom: "0.3em",
  },
  ".cm-rz-pageBreak::before": {
    content: '"ページ " attr(data-page) "  "',
    fontFamily: "var(--font-body)",
  },
  // 領域の区切り(---): 線は左の棒1本だけ。棒の色で、どのページかがわかり(=== で色が変わる)、
  // --- の行で棒が途切れることで、領域の区切りがわかる。背景の色はつけない(文字がぼやけるため)
  ".cm-rz-regionBreak": {
    color: "var(--color-text)",
    fontWeight: "700",
    letterSpacing: "0.15em",
    fontSize: "0.85em",
    opacity: "0.75",
    paddingTop: "0.5em",
    paddingBottom: "0.5em",
  },
  ".cm-rz-inRegion": {
    paddingLeft: "12px",
    backgroundRepeat: "no-repeat",
    backgroundImage: "linear-gradient(var(--rz-bar), var(--rz-bar))",
    backgroundSize: "4px 100%",
    backgroundPosition: "0 0",
  },
});

// md や Setting の、記号の色分けと、ページごとのブロック表示
export const rendalizeHighlight = (options: Options): Extension => [
  ViewPlugin.fromClass(
    class {
      decorations: DecorationSet;

      constructor(view: EditorView) {
        this.decorations = buildDecorations(view, options);
      }

      update(update: ViewUpdate) {
        if (update.docChanged) this.decorations = buildDecorations(update.view, options);
      }
    },
    { decorations: (plugin) => plugin.decorations },
  ),
  highlightTheme,
];
