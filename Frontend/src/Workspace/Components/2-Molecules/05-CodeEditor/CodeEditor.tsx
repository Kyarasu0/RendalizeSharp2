import { useEffect, useRef, useState } from "react";
import { javascript } from "@codemirror/lang-javascript";
import { markdown } from "@codemirror/lang-markdown";
import { EditorState } from "@codemirror/state";
import { basicSetup, EditorView } from "codemirror";
import styles from "./CodeEditor.module.css";

interface Props {
  // 最初に入れる文字(あとから変わっても、エディタは作り直さない。作り直すときは、key を変える)
  initialValue: string;
  language: "markdown" | "tsx";
  onChange: (text: string) => void;
  label: string;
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
  ".cm-activeLine": { backgroundColor: "var(--color-surface-muted)" },
  ".cm-activeLineGutter": { backgroundColor: "var(--color-surface-muted)" },
  "&.cm-focused": { outline: "none" },
});

// CodeMirror で、md や TSX を編集する
export const CodeEditor = ({ initialValue, language, onChange, label }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  const [startValue] = useState(initialValue);

  // 最新の onChange を、エディタから呼べるようにする
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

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
          editorTheme,
          language === "markdown" ? markdown() : javascript({ jsx: true, typescript: true }),
          EditorView.contentAttributes.of({ "aria-label": label }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) onChangeRef.current(update.state.doc.toString());
          }),
        ],
      }),
    });

    return () => view.destroy();
  }, [startValue, language, label]);

  return <div ref={containerRef} className={styles.codeEditor} />;
};
