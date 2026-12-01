import { RangeSetBuilder } from "@codemirror/state";
import type { Extension } from "@codemirror/state";
import { Decoration, EditorView, ViewPlugin } from "@codemirror/view";
import type { DecorationSet, ViewUpdate } from "@codemirror/view";
import { analyzeMarkdown } from "./analyzeMarkdown";

interface Options {
  // === で、ページごとのブロックに分けて見せるか(md では true、Setting では false)
  shouldSplitPages: boolean;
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
      if (info.kind === "pageBreak") classes.push("cm-rz-pageBreak");
      else if (info.page === 0) classes.push("cm-rz-metaBlock");
      else classes.push(info.page % 2 === 1 ? "cm-rz-pageOdd" : "cm-rz-pageEven");
    }

    if (info.kind === "regionBreak") classes.push("cm-rz-regionBreak");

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
  ".cm-rz-pipe": { color: "var(--color-text-muted)" },
  ".cm-rz-metaKey": { color: "var(--color-primary)", fontWeight: "600" },

  // ページごとのブロック(1ページずつ、帯の色を変える)
  ".cm-rz-metaBlock": {
    backgroundColor: "var(--color-surface-muted)",
  },
  ".cm-rz-pageOdd": {
    backgroundColor: "color-mix(in srgb, var(--color-primary) 5%, transparent)",
    boxShadow: "inset 4px 0 0 color-mix(in srgb, var(--color-primary) 55%, transparent)",
  },
  ".cm-rz-pageEven": {
    backgroundColor: "color-mix(in srgb, var(--color-accent) 6%, transparent)",
    boxShadow: "inset 4px 0 0 color-mix(in srgb, var(--color-accent) 55%, transparent)",
  },
  ".cm-rz-pageBreak": {
    color: "var(--color-primary)",
    fontWeight: "700",
    backgroundColor: "color-mix(in srgb, var(--color-primary) 18%, transparent)",
    borderTop: "1px solid var(--color-border)",
    paddingTop: "0.3em",
    paddingBottom: "0.3em",
  },
  ".cm-rz-pageBreak::before": {
    content: '"ページ " attr(data-page) "  "',
    fontFamily: "var(--font-body)",
  },
  ".cm-rz-regionBreak": {
    color: "var(--color-text-muted)",
    borderTop: "1px dashed var(--color-border)",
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
