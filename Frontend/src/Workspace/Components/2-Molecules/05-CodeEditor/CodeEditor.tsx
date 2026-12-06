import { useEffect, useImperativeHandle, useRef, useState } from "react";
import type { Ref } from "react";
import { javascript } from "@codemirror/lang-javascript";
import { EditorState } from "@codemirror/state";
import { basicSetup, EditorView } from "codemirror";
import type { HighlightSyntax } from "../../../Functions/Editor/analyzeMarkdown";
import { rendalizeHighlight } from "../../../Functions/Editor/rendalizeHighlight";
import { tsxHighlight } from "../../../Functions/Editor/tsxHighlight";
import styles from "./CodeEditor.module.css";

interface Props {
  // 最初に入れる文字(あとから変わっても、エディタは作り直さない。作り直すときは、key を変える)
  initialValue: string;
  // markdown: ページを === で区切る md / setting: Setting の md / tsx: 部品のコード
  language: "markdown" | "setting" | "tsx";
  onChange: (text: string) => void;
  label: string;
  // 貼り付けた画像を受け取って、カーソルに入れる文字を返す(入れないときは null)。なければ、画像の貼り付けは何もしない
  onPasteImage?: (file: File) => Promise<string | null>;
  // 見るだけ(直せない)
  isReadOnly?: boolean;
  // md の色をつける記号(Setting で決めたもの。エディタを作るときの値を使う)
  syntax?: HighlightSyntax | null;
  ref?: Ref<CodeEditorHandle>;
}

export interface CodeEditorHandle {
  // カーソルの位置に、文字を入れる(選んでいる文字は、置き換える)
  insertText: (text: string) => void;
}

// パレットの色とフォントに合わせた、エディタの見た目
const editorTheme = EditorView.theme({
  "&": {
    height: "100%",
    color: "var(--color-text)",
    backgroundColor: "transparent",
  },
  ".cm-content": { fontFamily: "var(--font-mono)", caretColor: "var(--color-primary)" },
  ".cm-scroller": { fontFamily: "var(--font-mono)" },
  ".cm-gutters": {
    color: "var(--color-text-muted)",
    backgroundColor: "var(--color-surface-muted)",
    border: "none",
  },
  // 左の余白(行番号の周りと、本文の左に、空白を空ける)
  ".cm-lineNumbers .cm-gutterElement": { padding: "0 0.75rem 0 1rem" },
  ".cm-line": { padding: "0 0.5rem 0 1.1rem" },
  // 選んだ文字の背景は、行の背景の下に描かれるので、いま居る行の背景は、透かす(透かさないと、選んだ文字が隠れる)
  ".cm-activeLine": { backgroundColor: "color-mix(in srgb, var(--color-surface-muted) 40%, transparent)" },
  ".cm-activeLineGutter": { backgroundColor: "var(--color-surface-muted)" },
  "&.cm-focused": { outline: "none" },
  // 点滅する、文字入力の位置の縦棒(CodeMirror が自分で描くので、色を決めないと黒になり、暗い背景では見えない)
  ".cm-cursor, .cm-dropCursor": {
    borderLeft: "2px solid var(--color-primary)",
    marginLeft: "-1px",
  },
  // 選んでいる文字の背景(CodeMirror の初期の薄い色に負けないよう、濃くして、!important をつける)
  "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection":
    {
      backgroundColor: "color-mix(in srgb, var(--color-primary) 55%, transparent) !important",
    },
});

// CodeMirror で、md や TSX を編集する
export const CodeEditor = ({ initialValue, language, onChange, label, onPasteImage, isReadOnly = false, syntax, ref }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onPasteImageRef = useRef(onPasteImage);
  const [startValue] = useState(initialValue);
  const syntaxRef = useRef(syntax);

  // 最新の onChange を、エディタから呼べるようにする
  useEffect(() => {
    onChangeRef.current = onChange;
    onPasteImageRef.current = onPasteImage;
    syntaxRef.current = syntax;
  }, [onChange, onPasteImage, syntax]);

  useImperativeHandle(ref, () => ({
    insertText: (text) => {
      const view = viewRef.current;
      if (!view) return;

      view.dispatch(view.state.replaceSelection(text));
      view.focus();
    },
  }));

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const view = new EditorView({
      parent: container,
      state: EditorState.create({
        doc: startValue,
        extensions: [
          basicSetup,
          EditorView.lineWrapping,
          EditorState.readOnly.of(isReadOnly),
          editorTheme,
          language === "tsx"
            ? [javascript({ jsx: true, typescript: true }), tsxHighlight]
            : rendalizeHighlight({ shouldSplitPages: language === "markdown", syntax: syntaxRef.current ?? undefined }),
          // 赤い波線(スペルチェック)や、勝手な変換は、止める
          EditorView.contentAttributes.of({
            "aria-label": label,
            spellcheck: "false",
            autocorrect: "off",
            autocapitalize: "off",
          }),
          EditorView.domEventHandlers({
            paste: (event, view) => {
              const handler = onPasteImageRef.current;
              const imageFile = [...(event.clipboardData?.files ?? [])].find((file) =>
                file.type.startsWith("image/"),
              );
              if (!handler || !imageFile) return false;

              event.preventDefault();
              void handler(imageFile).then((text) => {
                if (text !== null) view.dispatch(view.state.replaceSelection(text));
              });
              return true;
            },
          }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) onChangeRef.current(update.state.doc.toString());
          }),
        ],
      }),
    });

    viewRef.current = view;

    return () => {
      viewRef.current = null;
      view.destroy();
    };
  }, [startValue, language, label, isReadOnly]);

  return <div ref={containerRef} className={styles.codeEditor} />;
};
