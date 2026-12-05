import { useEffect, useRef, useState } from "react";
import { Menu, MonitorPlay, Pencil, X } from "lucide-react";
import type { HeaderProps } from "../../../../Core/ComponentTypes";
import { DraftControls } from "../../../Components/2-Molecules/11-DraftControls/DraftControls";
import { ZipHeaderControls } from "../../../Components/2-Molecules/09-ZipHeaderControls/ZipHeaderControls";
import { ExpandButton } from "../../../Components/1-Atoms/18-ExpandButton/ExpandButton";
import { useViewportSize } from "../../../Functions/Interaction/useViewportSize";
import styles from "./NormalHeader.module.css";

const NARROW_WIDTH_PX = 600;

// Web モードの上部(左にサービス名、右に zip の操作、エディタ、3本線のボタン。3本線を押すと、章の一覧が開く。一覧は、スクロールで見られる)
export const NormalHeader = ({
  serviceName,
  sections,
  onOpenEditor,
  draftName,
  onSwitchMode,
}: HeaderProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  // 狭い画面では、下書きの操作を、アイコンだけにする
  const isNarrow = useViewportSize().width < NARROW_WIDTH_PX;

  // 外を押すか、Esc で閉じる
  useEffect(() => {
    if (!isMenuOpen) return;

    const closeOnOutside = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node))
        setIsMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    window.addEventListener("pointerdown", closeOnOutside);
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      window.removeEventListener("pointerdown", closeOnOutside);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isMenuOpen]);

  return (
    <header ref={headerRef} className={styles.header}>
      <a
        className={styles.serviceName}
        href={import.meta.env.BASE_URL}
        title="ホームに戻る"
      >
        {serviceName}
      </a>

      <div className={styles.actions}>
        {draftName && (
          <DraftControls draftName={draftName} isCompact={isNarrow} />
        )}
        <ZipHeaderControls onCreated={onOpenEditor} />

        <ExpandButton
          icon={<MonitorPlay />}
          label="スライドモード"
          aria-label="スライドモードで見る"
          onClick={onSwitchMode}
        />

        <ExpandButton
          icon={<Pencil />}
          label="エディタ"
          aria-label="エディタを開く"
          onClick={onOpenEditor}
        />

        {sections.length > 0 && (
          <ExpandButton
            icon={isMenuOpen ? <X /> : <Menu />}
            label="章の一覧"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
          />
        )}
      </div>

      {isMenuOpen && sections.length > 0 && (
        <nav className={styles.menu} aria-label="章の一覧">
          {sections.map((section) => (
            <a
              key={section.id}
              className={styles.link}
              href={`#${section.id}`}
              onClick={() => setIsMenuOpen(false)}
            >
              {section.title}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
};
