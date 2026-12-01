import { Fragment, useMemo } from "react";
import type { ReactNode } from "react";
import type { ContentComponent } from "../../../../Core/ComponentTypes";
import { useTheme } from "../../../../Core/Contexts/ThemeContext";
import { useContentComponents } from "../../../../Core/Contexts/useContentComponents";
import type { ContentNode } from "../../../../Core/Types";
import { runPipelines } from "../../../Functions/Pipelines/runPipelines";
import { ErrorBoundary } from "../../1-Atoms/08-ErrorBoundary/ErrorBoundary";
import { InlineText } from "../../1-Atoms/06-InlineText/InlineText";
import styles from "./RegionContent.module.css";

interface Props {
  content: string;
}

const warnedNames = new Set<string>();

// ノードの中の文字だけを、つなげる
const toPlainText = (nodes: ContentNode[]): string =>
  nodes.map((node) => (node.kind === "text" ? node.text : toPlainText(node.children))).join("");

const renderNodes = (nodes: ContentNode[], registry: Record<string, ContentComponent>): ReactNode[] =>
  nodes.map((node, index) => renderNode(node, index, registry));

// Pipeline の結果(ノード)を、Registry から引いたコンポーネントで描く
const renderNode = (
  node: ContentNode,
  index: number,
  registry: Record<string, ContentComponent>,
): ReactNode => {
  if (node.kind === "text") return <InlineText key={index} text={node.text} />;

  const ContentComponent = registry[node.name];

  // 登録されていない名前は、画面にも出して、気づけるようにする
  if (!ContentComponent) {
    if (!warnedNames.has(node.name)) {
      warnedNames.add(node.name);
      console.warn(`コンポーネント「${node.name}」は登録されていません`);
    }

    return (
      <span key={index} className={styles.unknown}>
        [未登録のコンポーネント: {node.name}]
      </span>
    );
  }

  const items = node.items?.map((item, itemIndex) => (
    <Fragment key={itemIndex}>{renderNodes(item, registry)}</Fragment>
  ));

  return (
    <ErrorBoundary key={index} name={node.name}>
      <ContentComponent
        props={node.props}
        text={toPlainText(node.children)}
        items={items ?? null}
      >
        {renderNodes(node.children, registry)}
      </ContentComponent>
    </ErrorBoundary>
  );
};

// 領域の内容(md)を、記号の表で変換して、描く
export const RegionContent = ({ content }: Props) => {
  const { setting } = useTheme();
  const registry = useContentComponents();

  const nodes = useMemo(
    () =>
      runPipelines(content, { lineRules: setting.lineRules, wrapRules: setting.wrapRules }),
    [content, setting],
  );

  return <>{renderNodes(nodes, registry)}</>;
};
