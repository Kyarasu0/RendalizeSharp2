import { useEffect, useState } from "react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { useTextStyle } from "../../../Functions/Palette/useTextStyle";
import "katex/dist/katex.min.css";
import styles from "./Equation.module.css";

// LaTeX の数式(Setting の wrap に「$$,$$: Math(block, mode=display)」と「$$,$$: Math(raw, mode=inline)」と書く)。
// 行だけで書くと、中央に大きく出る。文章の途中に書くと、文字と同じ行に出る。書き間違いは、そのまま文字で出す。
// 描くのは KaTeX(読み込みは、数式があるときだけ)。color、fontSize も受け取る
export const Equation = ({ props, text }: ContentComponentProps) => {
  const [html, setHtml] = useState<string | null>(null);
  const textStyle = useTextStyle(props);
  const isDisplay = props.mode === "display";
  const latex = text.trim();

  useEffect(() => {
    let isCancelled = false;

    void import("katex").then((module) => {
      if (isCancelled) return;
      setHtml(module.default.renderToString(latex, { displayMode: isDisplay, throwOnError: false, output: "htmlAndMathml" }));
    });

    return () => {
      isCancelled = true;
    };
  }, [latex, isDisplay]);

  // 読み込むまでは、書いた文字を出す(位置がずれないように)
  if (html === null) {
    return <span className={isDisplay ? styles.display : styles.inline} style={textStyle}>{latex}</span>;
  }

  return (
    <span
      className={isDisplay ? styles.display : styles.inline}
      style={textStyle}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
