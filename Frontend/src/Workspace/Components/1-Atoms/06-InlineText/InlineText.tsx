import type { ReactNode } from "react";
import { parseInlineMarkdown } from "../../../Functions/Markdown/parseInlineMarkdown";
import type { InlineToken } from "../../../Functions/Markdown/parseInlineMarkdown";
import styles from "./InlineText.module.css";

interface Props {
  text: string;
}

const renderTokens = (tokens: InlineToken[]): ReactNode[] =>
  tokens.map((token, index) => {
    switch (token.kind) {
      case "text":
        return token.text;
      case "code":
        return (
          <code key={index} className={styles.code}>
            {token.text}
          </code>
        );
      case "bold":
        return <strong key={index}>{renderTokens(token.children)}</strong>;
      case "italic":
        return <em key={index}>{renderTokens(token.children)}</em>;
      case "delete":
        return <del key={index}>{renderTokens(token.children)}</del>;
      case "link":
        return (
          <a key={index} className={styles.link} href={token.href}>
            {renderTokens(token.children)}
          </a>
        );
    }
  });

// 文中の太字、斜体、コード、リンクを描く
export const InlineText = ({ text }: Props) => <>{renderTokens(parseInlineMarkdown(text))}</>;
