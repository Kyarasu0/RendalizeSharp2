import { FileArchive } from "lucide-react";
import { useZip } from "../../../../Core/Contexts/ZipContext";
import { useIsRootPath } from "../../../Functions/Interaction/useLocationSearch";
import { PickerMenu } from "../../2-Molecules/13-PickerMenu/PickerMenu";

interface Props {
  // 狭い場所では、幅をおさえる
  isCompact?: boolean;
  // 縦幅を大きくするか(スライドモードの左下で使う)
  isLarge?: boolean;
  // 一覧を、上に開くか(画面の下に置くとき)
  opensUpward?: boolean;
}

// ブラウザに保存してある zip を選んで、使い始めるメニュー(保存した zip がなければ、またルート以外では、何も出さない)
export const ZipSelect = ({
  isCompact = false,
  isLarge = false,
  opensUpward = false,
}: Props) => {
  const { savedNames, bundle, select } = useZip();
  const isRoot = useIsRootPath();

  if (!isRoot || savedNames.length === 0) return null;

  return (
    <PickerMenu
      icon={<FileArchive aria-hidden="true" />}
      placeholder="保存した zip を選ぶ"
      options={savedNames.map((name) => ({ value: name, label: name }))}
      value={
        bundle && savedNames.includes(bundle.fileName) ? bundle.fileName : null
      }
      onSelect={(name) => void select(name)}
      ariaLabel="保存した zip を選ぶ"
      isLarge={isLarge}
      isCompact={isCompact}
      opensUpward={opensUpward}
    />
  );
};
