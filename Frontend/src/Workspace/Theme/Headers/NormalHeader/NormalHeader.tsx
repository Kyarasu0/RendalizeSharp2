import { useState } from "react";
import { Menu, X } from "lucide-react";
import type { HeaderProps } from "../../../../Core/ComponentTypes";
import styles from "./NormalHeader.module.css";

// Web モードの上部(左にサービス名、右にセクションへ移るメニュー)
export const NormalHeader = ({ serviceName, sections }: HeaderProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className={styles.header}>
      <a className={styles.serviceName} href="#top">
        {serviceName}
      </a>

      {sections.length > 0 && (
        <>
          <button
            type="button"
            className={styles.menuButton}
            aria-label="メニュー"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
          >
            {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>

          <nav className={isMenuOpen ? styles.menuOpen : styles.menu}>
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
        </>
      )}
    </header>
  );
};
