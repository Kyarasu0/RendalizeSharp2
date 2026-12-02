import { FileText } from "lucide-react";
import { useZip } from "../../../../Core/Contexts/ZipContext";
import { findZipMarkdownPath } from "../../../Functions/Zip/assets";
import {
  navigateToFile,
  useLocationSearch,
} from "../../../Functions/Interaction/useLocationSearch";
import { PickerMenu } from "../../2-Molecules/13-PickerMenu/PickerMenu";

interface Props {
  isCompact?: boolean;
  isLarge?: boolean;
  opensUpward?: boolean;
}

// 使っている zip の中の md を選ぶメニュー(md が2つ以上あるときだけ出す)
export const ZipMarkdownSelect = ({
  isCompact = false,
  isLarge = false,
  opensUpward = false,
}: Props) => {
  const { bundle } = useZip();
  const requestedFile = new URLSearchParams(useLocationSearch()).get("file");

  if (!bundle || requestedFile !== null) return null;

  const paths = Object.keys(bundle.markdowns).sort();
  if (paths.length < 2) return null;

  // ?file= がないときは、ホームの紹介ページを見ているので、zip の md は選ばれていない
  const currentPath =
    requestedFile === null
      ? null
      : findZipMarkdownPath(
          bundle.markdowns,
          bundle.mainMarkdown,
          requestedFile,
        );

  return (
    <PickerMenu
      icon={<FileText aria-hidden="true" />}
      placeholder="md を選ぶ"
      options={paths.map((path) => ({ value: path, label: path }))}
      value={currentPath}
      onSelect={(path) => navigateToFile(path.split("/").pop() ?? path)}
      ariaLabel="zip の中の md を選ぶ"
      isLarge={isLarge}
      isCompact={isCompact}
      opensUpward={opensUpward}
    />
  );
};
