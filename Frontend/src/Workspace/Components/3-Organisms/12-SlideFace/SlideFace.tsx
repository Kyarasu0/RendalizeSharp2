import { useTheme } from "../../../../Core/Contexts/ThemeContext";
import type { Page } from "../../../../Core/Types";
import { shouldShowPageNumber } from "../../../Functions/Slide/pageNumber";
import { FitBox } from "../../1-Atoms/10-FitBox/FitBox";
import { PageNumber } from "../../1-Atoms/03-PageNumber/PageNumber";
import { PageView } from "../05-PageView/PageView";
import styles from "./SlideFace.module.css";

interface Props {
  page: Page;
  // 何ページ目か(0 から)
  index: number;
  pageCount: number;
  // PageView の id
  id: string;
  // ページ番号を出さないか(Web モードは、出さない)
  shouldHidePageNumber?: boolean;
}

const DEFAULT_PAGE_NUMBER_SIZE = "small";

// スライド1枚の、背景を除いた中身(ページ本体と、ページ番号)。
// 1枚に収まらないときは、縮めて収める。親が、スライドの大きさの枠を用意する
export const SlideFace = ({ page, index, pageCount, id, shouldHidePageNumber = false }: Props) => {
  const { setting } = useTheme();
  const shouldShowNumber = !shouldHidePageNumber && shouldShowPageNumber(setting.slide, index);

  return (
    <>
      <div className={styles.content}>
        <FitBox resetKey={`${id}:${page.title}:${page.regions.length}`}>
          <PageView page={page} id={id} shouldReserveFooterSpace={shouldShowNumber} />
        </FitBox>
      </div>

      {shouldShowNumber && (
        <div className={styles.pageNumber}>
          <PageNumber
            current={index + 1}
            total={pageCount}
            size={setting.slide.pageNumberSize ?? DEFAULT_PAGE_NUMBER_SIZE}
          />
        </div>
      )}
    </>
  );
};
