import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { highlightCode } from "../../../Functions/Highlight/highlightCode";
import { splitCodeLanguage } from "../../../Functions/Markdown/splitCodeLanguage";
import { useTextStyle } from "../../../Functions/Palette/useTextStyle";
import styles from "./CodeBlock.module.css";

const COPIED_MS = 1500;

// ``` で囲んだコードブロック(Setting の wrap に block で書く)。言語の名前を出して(bash、js、ts、py は色分けする)、中身をコピーするボタンを付ける。
// color、font、fontSize、align を受け取る
export const CodeBlock = ({ props, text: rawText }: ContentComponentProps) => {
  const [isCopied, setIsCopied] = useState(false);
  const textStyle = useTextStyle(props);
  // 最初の行が言語の名前のとき(```js)は、言語として読む。language= で決めたときは、全部をコードとする
  const { language, code: text } = props.language
    ? { language: props.language, code: rawText }
    : splitCodeLanguage(rawText);

  const copy = () => {
    void navigator.clipboard
      .writeText(text)
      .then(() => {
        setIsCopied(true);
        window.setTimeout(() => setIsCopied(false), COPIED_MS);
      })
      .catch(() => undefined);
  };

  return (
    <figure className={styles.codeBlock}>
      <figcaption className={styles.header}>
        <span className={styles.language}>{language ?? "text"}</span>
        <button type="button" className={styles.copyButton} aria-label="コードをコピー" data-print="hide" onClick={copy}>
          {isCopied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        </button>
      </figcaption>
      <pre className={styles.pre} style={textStyle}>
        <code>
          {highlightCode(text, language).map((token, index) =>
            token.type === "plain" ? (
              token.text
            ) : (
              <span key={index} className={styles[token.type]}>
                {token.text}
              </span>
            ),
          )}
        </code>
      </pre>
    </figure>
  );
};
