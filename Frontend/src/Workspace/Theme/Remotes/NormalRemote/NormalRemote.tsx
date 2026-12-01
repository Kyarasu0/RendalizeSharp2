import { ChevronLeft, ChevronRight } from "lucide-react";
import type { RemoteProps } from "../../../../Core/ComponentTypes";
import styles from "./NormalRemote.module.css";

// スライドモードの操作盤(前へ、次へ、今のページ)
export const NormalRemote = ({ onPrevious, onNext, currentIndex, pageCount }: RemoteProps) => (
  <nav className={styles.remote} aria-label="スライドの操作">
    <button
      type="button"
      className={styles.button}
      aria-label="前のページ"
      disabled={currentIndex <= 0}
      onClick={onPrevious}
    >
      <ChevronLeft aria-hidden="true" />
    </button>

    <span className={styles.counter}>
      {currentIndex + 1} / {pageCount}
    </span>

    <button
      type="button"
      className={styles.button}
      aria-label="次のページ"
      disabled={currentIndex >= pageCount - 1}
      onClick={onNext}
    >
      <ChevronRight aria-hidden="true" />
    </button>
  </nav>
);
