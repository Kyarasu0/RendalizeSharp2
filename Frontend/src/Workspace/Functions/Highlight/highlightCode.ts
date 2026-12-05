export type CodeTokenType = "plain" | "comment" | "string" | "number" | "keyword" | "variable" | "flag" | "command" | "operator";

export interface CodeToken {
  text: string;
  type: CodeTokenType;
}

interface Rule {
  type: CodeTokenType;
  pattern: RegExp;
}

// 規則を先頭から順に当てて、行き当たった最初のものを取る(どれにも当たらない 1 文字は、plain)
const tokenizeWithRules = (code: string, rules: Rule[]): CodeToken[] => {
  const tokens: CodeToken[] = [];
  const sticky = rules.map((rule) => ({ type: rule.type, pattern: new RegExp(rule.pattern.source, "y") }));
  let index = 0;

  const push = (text: string, type: CodeTokenType) => {
    const last = tokens[tokens.length - 1];
    if (last && last.type === type) last.text += text;
    else tokens.push({ text, type });
  };

  while (index < code.length) {
    let isMatched = false;

    for (const rule of sticky) {
      rule.pattern.lastIndex = index;
      const match = rule.pattern.exec(code);
      if (match && match[0] !== "") {
        push(match[0], rule.type);
        index += match[0].length;
        isMatched = true;
        break;
      }
    }

    if (!isMatched) {
      push(code[index], "plain");
      index += 1;
    }
  }

  return tokens;
};

const STRING = /"(?:\\[\s\S]|[^"\\])*"?|'(?:\\[\s\S]|[^'\\])*'?/;
const NUMBER = /\b\d+(?:\.\d+)?\b/;

const SCRIPT_KEYWORDS =
  /\b(?:import|export|from|default|const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|async|await|try|catch|finally|throw|typeof|interface|type|as|true|false|null|undefined)\b/;
const PYTHON_KEYWORDS =
  /\b(?:import|from|as|def|class|return|if|elif|else|for|while|in|not|and|or|is|with|try|except|finally|raise|pass|break|continue|lambda|yield|True|False|None|self)\b/;

const scriptRules: Rule[] = [
  { type: "comment", pattern: /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/ },
  { type: "string", pattern: new RegExp(STRING.source + "|`(?:\\\\[\\s\\S]|[^`\\\\])*`?") },
  { type: "keyword", pattern: SCRIPT_KEYWORDS },
  { type: "number", pattern: NUMBER },
];

const pythonRules: Rule[] = [
  { type: "comment", pattern: /#[^\n]*/ },
  { type: "string", pattern: STRING },
  { type: "keyword", pattern: PYTHON_KEYWORDS },
  { type: "number", pattern: NUMBER },
];

const BASH_KEYWORDS = new Set([
  "if", "then", "else", "elif", "fi", "for", "while", "until", "do", "done", "case", "esac", "in", "function",
  "return", "export", "local", "source", "exit",
]);

// bash: 行のはじめ(や、|、&&、;、$( のあと)の単語をコマンドとして色分けする。\ で終わる行は、次の行も続き
const tokenizeBash = (code: string): CodeToken[] => {
  const tokens: CodeToken[] = [];
  const push = (text: string, type: CodeTokenType) => {
    const last = tokens[tokens.length - 1];
    if (last && last.type === type) last.text += text;
    else tokens.push({ text, type });
  };

  let index = 0;
  let isCommandPosition = true;
  let isLineStart = true;

  while (index < code.length) {
    const rest = code.slice(index);
    let match: RegExpMatchArray | null;

    if ((match = rest.match(/^\n/))) {
      push(match[0], "plain");
      // 直前が \ なら、次の行も同じコマンドの続き
      const before = code.slice(0, index).replace(/[ \t]+$/, "");
      isCommandPosition = !before.endsWith("\\");
      isLineStart = true;
    } else if (isLineStart && (match = rest.match(/^\$ /))) {
      push(match[0], "operator");
      isLineStart = false;
    } else if ((match = rest.match(/^[ \t]+/))) {
      push(match[0], "plain");
    } else if ((match = rest.match(/^#[^\n]*/)) && (index === 0 || /\s/.test(code[index - 1]))) {
      push(match[0], "comment");
      isLineStart = false;
    } else if ((match = rest.match(new RegExp("^(?:" + STRING.source + ")")))) {
      push(match[0], "string");
      isCommandPosition = false;
      isLineStart = false;
    } else if ((match = rest.match(/^(?:\$\{[^}]*\}|\$\([^)]*\)?|\$[A-Za-z_][A-Za-z0-9_]*|\$[0-9?!#@*$])/))) {
      push(match[0], "variable");
      isCommandPosition = false;
      isLineStart = false;
    } else if ((match = rest.match(/^(?:\|\||&&|[|;&]|>>?|<<?)/))) {
      push(match[0], "operator");
      isCommandPosition = /^(?:\|\||&&|[|;&])$/.test(match[0]);
      isLineStart = false;
    } else if ((match = rest.match(/^\\(?=\n)/))) {
      push("\\", "operator");
      isLineStart = false;
    } else if ((match = rest.match(/^--?[A-Za-z][\w-]*(?:=)?/)) && !isCommandPosition) {
      push(match[0], "flag");
      isLineStart = false;
    } else if (isCommandPosition && (match = rest.match(/^([A-Za-z_]\w*=)("(?:\\.|[^"\\])*"|'[^']*'|[^\s|;&]*)/))) {
      // FOO=bar の代入(コマンドの位置のまま。名前は変数、値は文字列か、そのまま)
      push(match[1], "variable");
      if (match[2] !== "") push(match[2], /^["']/.test(match[2]) ? "string" : "plain");
      isLineStart = false;
    } else if ((match = rest.match(/^[^\s|;&<>"'$#\\]+/))) {
      const word = match[0];
      if (BASH_KEYWORDS.has(word)) {
        push(word, "keyword");
        isCommandPosition = word !== "in";
      } else if (isCommandPosition) {
        push(word, "command");
        isCommandPosition = false;
      } else if (/^\d+$/.test(word)) {
        push(word, "number");
      } else {
        push(word, "plain");
      }
      isLineStart = false;
    } else {
      push(code[index], "plain");
      match = [code[index]] as unknown as RegExpMatchArray;
      isLineStart = false;
    }

    index += match[0].length;
  }

  return tokens;
};

const BASH_NAMES = new Set(["bash", "sh", "shell", "zsh", "console"]);
const SCRIPT_NAMES = new Set(["js", "jsx", "ts", "tsx", "javascript", "typescript", "json", "jsonc"]);
const PYTHON_NAMES = new Set(["py", "python"]);

// コードを、色分けのためのかたまりに分ける。言語が分からないときや、対応していない言語は、全部 plain
export const highlightCode = (code: string, language: string | null | undefined): CodeToken[] => {
  const name = (language ?? "").toLowerCase();

  if (BASH_NAMES.has(name)) return tokenizeBash(code);
  if (SCRIPT_NAMES.has(name)) return tokenizeWithRules(code, scriptRules);
  if (PYTHON_NAMES.has(name)) return tokenizeWithRules(code, pythonRules);

  return [{ text: code, type: "plain" }];
};
