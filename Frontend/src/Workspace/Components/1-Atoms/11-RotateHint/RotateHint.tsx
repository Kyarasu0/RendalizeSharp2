import { useState } from "react";
import { Smartphone, X } from "lucide-react";
import styles from "./RotateHint.module.css";

// スマホを縦に持っているときの、「横向きにすると大きく見える」という案内(閉じられる)
export const RotateHint = () => {
  const [isClosed, setIsClosed] = useState(false);

  if (isClosed) return null;

  return (
    <div className={styles.hint} role="status" data-print="hide">
      <Smartphone className={styles.icon} aria-hidden="true" />
      <span>横向きにすると、スライドが大きく見えます</span>
      <button type="button" className={styles.close} aria-label="案内を閉じる" onClick={() => setIsClosed(true)}>
        <X aria-hidden="true" />
      </button>
    </div>
  );
};
