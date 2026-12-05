import { Fragment, useMemo } from "react";
import type { ReactNode } from "react";
import type { ContentComponent } from "../../../../Core/ComponentTypes";
import { useTheme } from "../../../../Core/Contexts/ThemeContext";
import { useContentComponents } from "../../../../Core/Contexts/useContentComponents";
import type { ContentNode } from "../../../../Core/Types";
import { parseSpecOrName } from "../../../Functions/Markdown/parseSpec";
import { HTML_TAGS } from "../../../Functions/Pipelines/htmlTags";
import { createComponentNode } from "../../../Functions/Pipelines/nodes";
import { RENDER_ERROR_COMPONENT, runPipelines } from "../../../Functions/Pipelines/runPipelines";
import { ErrorBoundary } from "../../1-Atoms/08-ErrorBoundary/ErrorBoundary";
import { HtmlTag } from "../../1-Atoms/20-HtmlTag/HtmlTag";
import { InlineText } from "../../1-Atoms/06-InlineText/InlineText";
import styles from "./RegionContent.module.css";

interface Props {
  content: string;
}

const warnedNames = new Set<string>();

// 1行に、これだけを書いたときは、文章(Paragraph)で包まずに、そのまま領域に置く部品
// (包むと、枠の高さいっぱいに広がらない)
const BLOCK_COMPONENTS = new Set(["Timeline", "ProjectsList", "Stack", "JumpChatStack", "Table"]);

// ノードの中の文字だけを、つなげる
const toPlainText = (nodes: ContentNode[]): string =>
  nodes.map((node) => (node.kind === "text" ? node.text : toPlainText(node.children))).join("");

const LINE_BREAK_TAG = /<br\s*\/?>/i;
const UNESCAPED_PIPE = /(?<!\\)\|/;

// 1行(ノード)を、「|」でセルに分ける(\| は、| という文字)。行末の「|」のあとの空のセルは捨てる
const splitCells = (nodes: ContentNode[]): ContentNode[][] => {
  const cells: ContentNode[][] = [[]];

  for (const node of nodes) {
    if (node.kind !== "text") {
      cells[cells.length - 1].push(node);
      continue;
    }

    node.text.split(UNESCAPED_PIPE).forEach((part, partIndex) => {
      if (partIndex > 0) cells.push([]);
      const text = part.replace(/\\\|/g, "|");

      // セルの中の <br> は、改行にする
      text.split(LINE_BREAK_TAG).forEach((piece, pieceIndex) => {
        if (pieceIndex > 0) cells[cells.length - 1].push(createComponentNode("LineBreak", {}, []));
        if (piece !== "") cells[cells.length - 1].push({ kind: "text", text: piece });
      });
    });
  }

  if (cells.length > 1 && cells[cells.length - 1].length === 0) cells.pop();

  // 各セルの前後の空白は、外す
  return cells.map((cell) =>
    cell.map((node, index) => {
      if (node.kind !== "text") return node;
      let text = node.text;
      if (index === 0) text = text.trimStart();
      if (index === cell.length - 1) text = text.trimEnd();
      return { kind: "text" as const, text };
    }),
  );
};

const renderNodes = (nodes: ContentNode[], registry: Record<string, ContentComponent>): ReactNode[] =>
  nodes.map((node, index) => renderNode(node, index, registry));

// Pipeline の結果(ノード)を、Registry から引いたコンポーネントで描く
const renderNode = (
  node: ContentNode,
  index: number,
  registry: Record<string, ContentComponent>,
): ReactNode => {
  if (node.kind === "text") return <InlineText key={index} text={node.text} />;

  // 記号が md の記法とぶつかったときなどの、描画のエラー
  if (node.name === RENDER_ERROR_COMPONENT) {
    return (
      <span key={index} className={styles.error} role="alert">
        [エラー: {node.props.message}]
      </span>
    );
  }

  // 文章の中身が、年表や一覧だけのときは、文章の枠を外す
  if (node.name === "Paragraph" && node.children.length === 1) {
    const [onlyChild] = node.children;
    if (onlyChild.kind === "component" && BLOCK_COMPONENTS.has(onlyChild.name)) {
      return renderNode(onlyChild, index, registry);
    }
  }

  const ContentComponent = registry[node.name];

  const items = node.items?.map((item, itemIndex) => (
    <Fragment key={itemIndex}>{renderNodes(item, registry)}</Fragment>
  ));

  // コンポーネントの名前でなければ、HTML のタグとして描く(h1 など)
  if (!ContentComponent && HTML_TAGS.has(node.name)) {
    return (
      <ErrorBoundary key={index} name={node.name}>
        <HtmlTag tag={node.name} props={node.props} items={items ?? null}>
          {renderNodes(node.children, registry)}
        </HtmlTag>
      </ErrorBoundary>
    );
  }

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

  // 表(Table)は、行を「|」でセルに分けて渡す
  const rows =
    node.name === "Table"
      ? (node.items?.map((item) => {
          const cells = splitCells(item);
          return { cells: cells.map((cell) => renderNodes(cell, registry)), texts: cells.map(toPlainText) };
        }) ?? null)
      : null;

  return (
    <ErrorBoundary key={index} name={node.name}>
      <ContentComponent
        props={node.props}
        text={toPlainText(node.children)}
        items={items ?? null}
        rows={rows}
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

  const nodes = useMemo(() => {
    const result = runPipelines(content, { lineRules: setting.lineRules, wrapRules: setting.wrapRules });
    const paragraphProps = setting.page.defaultParagraph ? parseSpecOrName(setting.page.defaultParagraph).props : {};

    // 文章(Paragraph)の既定の引数は、Setting の page の defaultParagraph から
    return result.map((node) =>
      node.kind === "component" && node.name === "Paragraph"
        ? { ...node, props: { ...paragraphProps, ...node.props } }
        : node,
    );
  }, [content, setting]);

  return <>{renderNodes(nodes, registry)}</>;
};
