import { Pencil } from "lucide-react";
import styles from "./EditorButton.module.css";

interface Props {
  onClick: () => void;
}

// Web モードの右下に出る、エディタを開くボタン(スライドモードでは、リモコンにある)
export const EditorButton = ({ onClick }: Props) => (
  <button type="button" className={styles.editorButton} aria-label="エディタを開く" onClick={onClick} data-print="hide">
    <Pencil aria-hidden="true" />
  </button>
);
