import { useState } from "react";
import { Check, Copy } from "lucide-react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import styles from "./CodeBlock.module.css";

const COPIED_MS = 1500;

// ``` で囲んだコードブロック。言語の名前を出して、中身をコピーするボタンを付ける
export const CodeBlock = ({ props, text }: ContentComponentProps) => {
  const [isCopied, setIsCopied] = useState(false);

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
        <span className={styles.language}>{props.language ?? "text"}</span>
        <button type="button" className={styles.copyButton} aria-label="コードをコピー" data-print="hide" onClick={copy}>
          {isCopied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        </button>
      </figcaption>
      <pre className={styles.pre}>
        <code>{text}</code>
      </pre>
    </figure>
  );
};
