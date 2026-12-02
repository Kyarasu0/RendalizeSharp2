import type { ChangeEvent } from "react";
import { useZip } from "../../../../Core/Contexts/ZipContext";
import { findZipMarkdownPath } from "../../../Functions/Zip/assets";
import { navigateToFile, useLocationSearch } from "../../../Functions/Interaction/useLocationSearch";
import styles from "../16-ZipSelect/ZipSelect.module.css";

interface Props {
  isCompact?: boolean;
  isLarge?: boolean;
}

// 使っている zip の中の md を選ぶプルダウン(md が2つ以上あるときだけ出す)
export const ZipMarkdownSelect = ({ isCompact = false, isLarge = false }: Props) => {
  const { bundle } = useZip();
  const requestedFile = new URLSearchParams(useLocationSearch()).get("file");

  if (!bundle) return null;

  const paths = Object.keys(bundle.markdowns).sort();
  if (paths.length < 2) return null;

  // ?file= がないときは、ホームの紹介ページを見ているので、zip の md は選ばれていない
  const currentPath =
    requestedFile === null ? null : findZipMarkdownPath(bundle.markdowns, bundle.mainMarkdown, requestedFile);

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const path = event.target.value;
    if (path !== "") navigateToFile(path.split("/").pop() ?? path);
  };

  return (
    <select
      className={`${isLarge ? styles.largeSelect : styles.select} ${isCompact ? styles.compact : ""}`}
      aria-label="zip の中の md を選ぶ"
      title="zip の中の md を選ぶ"
      value={currentPath ?? ""}
      onChange={handleChange}
    >
      {currentPath === null && <option value="">md を選ぶ</option>}
      {paths.map((path) => (
        <option key={path} value={path}>
          {path}
        </option>
      ))}
    </select>
  );
};
