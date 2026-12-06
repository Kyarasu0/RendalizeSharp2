import type { ContentNode, LineRule, WrapRule } from "../../../Core/Types";
import { parseArguments } from "../Markdown/parseArguments";
import { startsWithMarkdownSyntax } from "../Markdown/parseInlineMarkdown";
import { readCall } from "./callSyntax";
import { readEscape, sortByLengthDescending } from "./escapeSyntax";
import { matchLineRule, unescapeLineMarker } from "./lineRules";
import { createComponentNode, createTextNode } from "./nodes";
import { findBlockWrap } from "./blockWrap";
import { findWrap } from "./wrapRules";

export interface PipelineRules {
  lineRules: LineRule[];
  wrapRules: WrapRule[];
}

const PARAGRAPH_COMPONENT = "Paragraph";
const LINE_BREAK_COMPONENT = "LineBreak";
// 記号が md の記法とぶつかったときに、描画に出すエラーの名前
export const RENDER_ERROR_COMPONENT = "RenderError";
const STRUCTURE_SYMBOLS = ["{", "}"];

// 長い記号を先に判定できるよう、規則を並べ替える
const sortRules = (rules: PipelineRules): PipelineRules => ({
  lineRules: [...rules.lineRules].sort((a, b) => b.marker.length - a.marker.length),
  wrapRules: [...rules.wrapRules].sort((a, b) => b.open.length - a.open.length),
});

const createConflictError = (symbol: string): ContentNode =>
  createComponentNode(
    RENDER_ERROR_COMPONENT,
    { message: `wrap の記号「${symbol}」が、md の記法(リンクなど)とぶつかっています。Setting の wrap の記号を変えてください` },
    [],
  );

// 文章の途中にある、挟み型の記号と \名前(引数){本文} を、コンポーネントにする
const parseInline = (text: string, rules: PipelineRules): ContentNode[] => {
  const nodes: ContentNode[] = [];
  const escapeSymbols = sortByLengthDescending([
    ...rules.wrapRules.flatMap((rule) => [rule.open, rule.close]),
    ...STRUCTURE_SYMBOLS,
  ]);
  let buffer = "";
  let index = 0;

  const flushBuffer = () => {
    if (buffer !== "") nodes.push(createTextNode(buffer));
    buffer = "";
  };

  while (index < text.length) {
    const character = text[index];

    // インラインコードの中は、変換しない
    if (character === "`") {
      const closeIndex = text.indexOf("`", index + 1);
      if (closeIndex > index) {
        buffer += text.slice(index, closeIndex + 1);
        index = closeIndex + 1;
        continue;
      }
    }

    if (character === "\\") {
      const call = readCall(text, index);

      // \名前(引数){本文}
      if (call) {
        flushBuffer();
        nodes.push(
          createComponentNode(
            call.name,
            parseArguments(call.argumentsText).named,
            parseInline(call.body, rules),
          ),
        );
        index += call.length;
        continue;
      }

      // \n は、改行(\name(...) のように、部品の呼び出しとして読めるものは、そちらを先に見る)
      if (text[index + 1] === "n") {
        flushBuffer();
        nodes.push(createComponentNode(LINE_BREAK_COMPONENT, {}, []));
        index += 2;
        continue;
      }

      // 記号の前の \ は、記号をただの文字にする
      const escape = readEscape(text, index, escapeSymbols);
      if (escape) {
        buffer += escape.literal;
        index += escape.length;
        continue;
      }

      buffer += character;
      index++;
      continue;
    }

    const wrap = findWrap(text, index, rules.wrapRules);

    // 挟み型の記号(md の記法とぶつかるときは、エラーにする)
    if (wrap) {
      flushBuffer();

      if (startsWithMarkdownSyntax(text, index)) {
        nodes.push(createConflictError(wrap.rule.open));
        index += wrap.length;
        continue;
      }

      nodes.push(
        createComponentNode(
          wrap.rule.component,
          { ...wrap.rule.props },
          wrap.rule.isRaw ? [createTextNode(wrap.inner)] : parseInline(wrap.inner, rules),
        ),
      );
      index += wrap.length;
      continue;
    }

    buffer += character;
    index++;
  }

  flushBuffer();
  return nodes;
};

// 領域の内容を、コンポーネントのノードに変える
export const runPipelines = (content: string, pipelineRules: PipelineRules): ContentNode[] => {
  const rules = sortRules(pipelineRules);
  const nodes: ContentNode[] = [];
  let paragraphLines: string[] = [];
  let group: { rule: LineRule; items: ContentNode[][] } | null = null;

  const flushParagraph = () => {
    if (paragraphLines.length > 0) {
      nodes.push(
        createComponentNode(PARAGRAPH_COMPONENT, {}, parseInline(paragraphLines.join("\n"), rules)),
      );
    }
    paragraphLines = [];
  };

  const flushGroup = () => {
    if (group) {
      nodes.push(createComponentNode(group.rule.component, { ...group.rule.props }, [], group.items));
    }
    group = null;
  };

  const lines = content.split("\n");

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const line = lines[lineIndex];

    // 複数行の挟み型の開始記号の前に \ があるときは、ただの文章にする
    if (
      line.startsWith("\\") &&
      rules.wrapRules.some((rule) => rule.block && line.slice(1).startsWith(rule.open))
    ) {
      flushGroup();
      paragraphLines.push(line.slice(1));
      continue;
    }

    // 複数行にまたがる挟み型(コードブロック、年表、一覧)。中は変換しない
    const block = findBlockWrap(lines, lineIndex, rules.wrapRules);
    if (block) {
      flushParagraph();
      flushGroup();
      nodes.push(
        block.kind === "conflict"
          ? createConflictError(block.symbol)
          : createComponentNode(block.rule.component, { ...block.rule.props }, [createTextNode(block.inner)]),
      );
      lineIndex += block.lineCount - 1;
      continue;
    }

    // 空行で、段落とまとまりを区切る
    if (line.trim() === "") {
      flushParagraph();
      flushGroup();
      continue;
    }

    // 行頭の記号の前に \ があるときは、ただの文章にする
    const unescapedLine = unescapeLineMarker(line, rules.lineRules);
    if (unescapedLine !== null) {
      flushGroup();
      paragraphLines.push(unescapedLine);
      continue;
    }

    const match = matchLineRule(line, rules.lineRules);

    if (!match) {
      flushGroup();
      paragraphLines.push(line);
      continue;
    }

    flushParagraph();

    // 同じ記号が続く行は、1つにまとめる(リストなど)
    if (match.rule.group) {
      const item = parseInline(match.rest, rules);
      if (group && group.rule === match.rule) {
        group.items.push(item);
      } else {
        flushGroup();
        group = { rule: match.rule, items: [item] };
      }
      continue;
    }

    flushGroup();
    nodes.push(
      createComponentNode(match.rule.component, { ...match.rule.props }, parseInline(match.rest, rules)),
    );
  }

  flushParagraph();
  flushGroup();

  return nodes;
};
