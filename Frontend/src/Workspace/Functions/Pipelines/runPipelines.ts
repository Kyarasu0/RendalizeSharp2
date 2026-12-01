import type { ContentNode, LineRule, WrapRule } from "../../../Core/Types";
import { parseArguments } from "../Markdown/parseArguments";
import { readCall } from "./callSyntax";
import { readEscape, sortByLengthDescending } from "./escapeSyntax";
import { matchLineRule, unescapeLineMarker } from "./lineRules";
import { createComponentNode, createTextNode } from "./nodes";
import { findWrap } from "./wrapRules";

export interface PipelineRules {
  lineRules: LineRule[];
  wrapRules: WrapRule[];
}

const PARAGRAPH_COMPONENT = "Paragraph";
const CODE_BLOCK_COMPONENT = "CodeBlock";
const LINE_BREAK_COMPONENT = "LineBreak";
const CODE_FENCE = "```";
const STRUCTURE_SYMBOLS = ["{", "}"];

// 長い記号を先に判定できるよう、規則を並べ替える
const sortRules = (rules: PipelineRules): PipelineRules => ({
  lineRules: [...rules.lineRules].sort((a, b) => b.marker.length - a.marker.length),
  wrapRules: [...rules.wrapRules].sort((a, b) => b.open.length - a.open.length),
});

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

    // 挟み型の記号
    if (wrap) {
      flushBuffer();
      nodes.push(
        createComponentNode(wrap.rule.component, { ...wrap.rule.props }, parseInline(wrap.inner, rules)),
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
  let fenceLines: string[] | null = null;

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

  // コードブロック(```言語 から ``` まで)は、CodeBlock にする(閉じていないときは、最後の行まで)
  const pushFence = (lines: string[]) => {
    const language = lines[0].trim().slice(CODE_FENCE.length).trim();
    const isClosed = lines.length > 1 && lines[lines.length - 1].trim().startsWith(CODE_FENCE);
    const body = lines.slice(1, isClosed ? -1 : undefined).join("\n");

    nodes.push(createComponentNode(CODE_BLOCK_COMPONENT, language ? { language } : {}, [createTextNode(body)]));
  };

  for (const line of content.split("\n")) {
    const isFenceLine = line.trim().startsWith(CODE_FENCE);

    // コードブロックの中は、変換しない
    if (fenceLines) {
      fenceLines.push(line);
      if (isFenceLine) {
        pushFence(fenceLines);
        fenceLines = null;
      }
      continue;
    }

    if (isFenceLine) {
      flushParagraph();
      flushGroup();
      fenceLines = [line];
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

  // コードブロックが閉じられていないときは、そのまま残す
  if (fenceLines) pushFence(fenceLines);

  flushParagraph();
  flushGroup();

  return nodes;
};
