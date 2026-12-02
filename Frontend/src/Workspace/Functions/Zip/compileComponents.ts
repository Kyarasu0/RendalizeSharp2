import type { ContentComponent } from "../../../Core/ComponentTypes";

// zip の部品が import してよいもの(名前 → 中身)
export type ModuleHost = Record<string, unknown>;

export interface CompiledComponents {
  components: Record<string, ContentComponent>;
  // 部品が import した CSS
  css: string;
  // 読み込めなかったファイルの、理由
  errors: string[];
}

const COMPONENT_EXTENSIONS = [".tsx", ".jsx"];
const RESOLVE_SUFFIXES = [
  "",
  ".tsx",
  ".ts",
  ".jsx",
  ".js",
  "/index.tsx",
  "/index.ts",
  "/index.jsx",
  "/index.js",
];
const COMPONENT_NAME = /^[A-Z][A-Za-z0-9]*$/;

// ./a/../b の、相対パスを整える
const joinPath = (fromPath: string, request: string): string => {
  const segments = fromPath.split("/").slice(0, -1);

  for (const part of request.split("/")) {
    if (part === "..") segments.pop();
    else if (part !== "." && part !== "") segments.push(part);
  }

  return segments.join("/");
};

// *.module.css の、クラス名を、ほかの CSS とぶつからない名前にして、元の名前から引ける表を作る
// (本体の CSS Modules と同じく、部品で styles.title のように使える)
const scopeCssModule = (
  css: string,
  scope: string,
): { css: string; classNames: Record<string, string> } => {
  const classNames: Record<string, string> = {};

  // { の前(セレクタ)にある .名前 だけを置き換える(url(a.png) や 0.5rem は触らない)
  const scoped = css.replace(/([^{}]*)\{/g, (_whole, head: string) => {
    const renamed = head.replace(
      /\.(-?[_a-zA-Z][\w-]*)/g,
      (_match, name: string) => {
        classNames[name] ??= `${scope}-${name}`;
        return `.${classNames[name]}`;
      },
    );
    return `${renamed}{`;
  });

  return { css: scoped, classNames };
};

const toMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

// zip の中の TSX(と TS、JS)を、ブラウザで変換して動かし、export した部品を取り出す
// (変換のライブラリ sucrase は大きいので、zip にコードがあるときだけ、読み込む)
export const compileComponents = async (
  codeFiles: Record<string, string>,
  styleFiles: Record<string, string>,
  host: ModuleHost,
): Promise<CompiledComponents> => {
  const { transform } = await import("sucrase");
  const moduleCache = new Map<string, Record<string, unknown>>();
  const importedStyles = new Set<string>();
  // *.module.css は、クラス名を変えた CSS と、その表を、ファイルごとに作る
  const scopedStyles = new Map<
    string,
    { css: string; classNames: Record<string, string> }
  >();
  const errors: string[] = [];
  const components: Record<string, ContentComponent> = {};

  const evaluate = (path: string): Record<string, unknown> => {
    const cached = moduleCache.get(path);
    if (cached) return cached;

    const module = { exports: {} as Record<string, unknown> };
    // 循環して import されたときは、途中までの結果を返す
    moduleCache.set(path, module.exports);

    try {
      const { code } = transform(codeFiles[path], {
        transforms: ["typescript", "jsx", "imports"],
        jsxRuntime: "automatic",
        production: true,
        filePath: path,
      });

      new Function("require", "exports", "module", code)(
        (request: string) => requireFrom(path, request),
        module.exports,
        module,
      );
    } catch (error) {
      moduleCache.delete(path);
      throw error;
    }

    moduleCache.set(path, module.exports);
    return module.exports;
  };

  const requireFrom = (fromPath: string, request: string): unknown => {
    if (request in host) return host[request];

    if (request.startsWith(".")) {
      const base = joinPath(fromPath, request);

      if (base in styleFiles) {
        if (!base.endsWith(".module.css")) {
          importedStyles.add(base);
          return {};
        }

        let scoped = scopedStyles.get(base);
        if (!scoped) {
          scoped = scopeCssModule(styleFiles[base], `z${scopedStyles.size}`);
          scopedStyles.set(base, scoped);
        }
        return { default: scoped.classNames, ...scoped.classNames };
      }

      const target = RESOLVE_SUFFIXES.map((suffix) => base + suffix).find(
        (candidate) => candidate in codeFiles,
      );
      if (target) return evaluate(target);

      throw new Error(`「${request}」が zip の中に見つかりません`);
    }

    throw new Error(
      `「${request}」は使えません(使えるのは ${Object.keys(host).join("、")} と、zip の中のファイルだけです)`,
    );
  };

  // .tsx と .jsx を、部品の入り口にする(1つが壊れても、ほかは動かす)
  for (const path of Object.keys(codeFiles)) {
    if (!COMPONENT_EXTENSIONS.some((extension) => path.endsWith(extension)))
      continue;

    try {
      const exported = evaluate(path);

      for (const [name, value] of Object.entries(exported)) {
        if (typeof value === "function" && COMPONENT_NAME.test(name)) {
          components[name] = value as ContentComponent;
        }
      }
    } catch (error) {
      errors.push(`${path}: ${toMessage(error)}`);
    }
  }

  return {
    components,
    css: [
      ...[...importedStyles].map((path) => styleFiles[path]),
      // *.module.css は、元の CSS も残す(import "./a.module.css" だけして、普通のクラス名で使う部品のため)
      ...[...scopedStyles.keys()].map((path) => styleFiles[path]),
      ...[...scopedStyles.values()].map((scoped) => scoped.css),
    ].join("\n"),
    errors,
  };
};
