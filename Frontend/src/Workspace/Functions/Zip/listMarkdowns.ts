import { classifyZip } from "./classifyZip";
import { readZip } from "./readZip";
import { peekZip } from "./zipStorage";

// 保存してある zip の、md の path の一覧(使い始めずに、中だけ見る)
export const listZipMarkdownPaths = async (fileName: string): Promise<string[]> => {
  const stored = await peekZip(fileName);
  if (!stored) return [];

  return Object.keys(classifyZip(readZip(stored.bytes)).markdowns).sort();
};
