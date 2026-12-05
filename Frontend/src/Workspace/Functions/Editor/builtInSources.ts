// 本体に入っている部品(TSX)、パレット、Setting の、元の文字(zip がないときに、エディタで見るだけで使う)。
// 文字は、開くときに、初めて読み込む
const COMPONENT_SOURCES = import.meta.glob(
  ["/src/Workspace/Components/**/*.tsx", "/src/Workspace/Theme/**/*.tsx", "!**/*.test.tsx"],
  { query: "?raw", import: "default" },
) as Record<string, () => Promise<string>>;

const PALETTE_SOURCES = import.meta.glob(
  [
    "/src/Workspace/Theme/ColorPalettes/*.{md,ts}",
    "/src/Workspace/Theme/FontPalettes/*.{md,ts}",
    "/src/Workspace/Theme/FontSizePalettes/*.{md,ts}",
    "!**/*.test.ts",
  ],
  { query: "?raw", import: "default" },
) as Record<string, () => Promise<string>>;

const SETTING_SOURCES = import.meta.glob("/src/Workspace/Settings/*.md", {
  query: "?raw",
  import: "default",
}) as Record<string, () => Promise<string>>;

const ROOT = "/src/Workspace/";

// 「/src/Workspace/Components/1-Atoms/…」を、zip と同じ形の path(「Components/1-Atoms/…」)にする
export const toZipPath = (globPath: string): string =>
  globPath.startsWith(ROOT) ? globPath.slice(ROOT.length) : globPath;

const SOURCES: Record<string, () => Promise<string>> = Object.fromEntries(
  Object.entries({ ...COMPONENT_SOURCES, ...PALETTE_SOURCES, ...SETTING_SOURCES }).map(
    ([globPath, load]) => [toZipPath(globPath), load],
  ),
);

// 見られるファイルの path の一覧
export const builtInSourcePaths = (): string[] => Object.keys(SOURCES).sort();

// 1つのファイルの文字を読む(ないときは null)
export const loadBuiltInSource = async (path: string): Promise<string | null> => {
  const load = SOURCES[path];
  return load ? load() : null;
};
