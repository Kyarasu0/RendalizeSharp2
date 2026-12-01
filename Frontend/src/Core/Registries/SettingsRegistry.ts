import type { Setting } from "../Types";
import { parseSetting } from "../../Workspace/Functions/Setting/parseSetting";

const markdownFiles = import.meta.glob<string>("../../Workspace/Settings/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

// md の Setting を、ファイル名から引ける一覧にする
export const SettingsRegistry: Record<string, Setting> = Object.fromEntries(
  Object.entries(markdownFiles).map(([path, markdown]) => [
    (path.split("/").pop() ?? path).replace(/\.md$/, ""),
    parseSetting(markdown),
  ]),
);

export const DEFAULT_SETTING_NAME = "Standard";
