import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import type { HeaderProps } from "../../../../Core/ComponentTypes";
import styles from "./NormalHeader.module.css";

// Web モードの上部(左にサービス名、右に3本線のボタン。押すと、章の一覧が開く。一覧は、スクロールで見られる)
export const NormalHeader = ({ serviceName, sections }: HeaderProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  // 外を押すか、Esc で閉じる
  useEffect(() => {
    if (!isMenuOpen) return;

    const closeOnOutside = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setIsMenuOpen(false);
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
      <a className={styles.serviceName} href="#top">
        {serviceName}
      </a>

      {sections.length > 0 && (
        <>
          <button
            type="button"
            className={styles.menuButton}
            aria-label="章の一覧"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
          >
            {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>

          {isMenuOpen && (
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
        </>
      )}
    </header>
  );
};
