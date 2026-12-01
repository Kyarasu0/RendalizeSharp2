import { strToU8, zipSync } from "fflate";
import type { ZipFiles } from "../Zip/readZip";

// 元の zip のファイルに、編集した文字のファイルを重ねて、新しい zip にする(同じ名前なら、編集したほうを使う)
export const buildEditedZip = (baseFiles: ZipFiles, editedTexts: Record<string, string>): Uint8Array => {
  const files: ZipFiles = { ...baseFiles };

  for (const [path, text] of Object.entries(editedTexts)) {
    files[path] = strToU8(text);
  }

  return zipSync(files);
};
