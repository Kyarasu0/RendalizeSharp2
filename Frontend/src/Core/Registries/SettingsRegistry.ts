import type { Setting } from "../Types";
import { parseSetting } from "../../Workspace/Functions/Setting/parseSetting";

const markdownFiles = import.meta.glob<string>("../../Workspace/Settings/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

const toName = (path: string): string => (path.split("/").pop() ?? path).replace(/\.md$/, "");

// md の Setting を、ファイル名から引ける一覧にする
export const SettingsRegistry: Record<string, Setting> = Object.fromEntries(
  Object.entries(markdownFiles).map(([path, markdown]) => [toName(path), parseSetting(markdown)]),
);

// エディタで編集するときの、もとの md(ファイル名 → 本文)
export const SettingSourcesRegistry: Record<string, string> = Object.fromEntries(
  Object.entries(markdownFiles).map(([path, markdown]) => [toName(path), markdown]),
);

export const DEFAULT_SETTING_NAME = "Standard";
