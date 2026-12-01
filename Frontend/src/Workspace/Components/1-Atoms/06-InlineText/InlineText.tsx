import type { ReactNode } from "react";
import { useOptionalZip } from "../../../../Core/Contexts/ZipContext";
import { parseInlineMarkdown } from "../../../Functions/Markdown/parseInlineMarkdown";
import type { InlineToken } from "../../../Functions/Markdown/parseInlineMarkdown";
import { resolveAssetSrc } from "../../../Functions/Zip/assets";
import styles from "./InlineText.module.css";

interface Props {
  text: string;
}

const renderTokens = (tokens: InlineToken[], resolveSrc: (src: string) => string): ReactNode[] =>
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
      case "image":
        return <img key={index} className={styles.image} src={resolveSrc(token.src)} alt={token.alt} />;
      case "bold":
        return <strong key={index}>{renderTokens(token.children, resolveSrc)}</strong>;
      case "italic":
        return <em key={index}>{renderTokens(token.children, resolveSrc)}</em>;
      case "delete":
        return <del key={index}>{renderTokens(token.children, resolveSrc)}</del>;
      case "link":
        return (
          <a key={index} className={styles.link} href={token.href}>
            {renderTokens(token.children, resolveSrc)}
          </a>
        );
    }
  });

// 文中の太字、斜体、コード、リンク、画像を描く(画像は、zip の中のファイルを先に探す)
export const InlineText = ({ text }: Props) => {
  const assetUrls = useOptionalZip()?.bundle?.assetUrls;
  const resolveSrc = (src: string): string => resolveAssetSrc(src, assetUrls, import.meta.env.BASE_URL) ?? src;

  return <>{renderTokens(parseInlineMarkdown(text), resolveSrc)}</>;
};
