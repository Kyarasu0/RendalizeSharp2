import { useEffect, useMemo } from "react";
import { useTheme } from "../../../../Core/Contexts/ThemeContext";
import { useContentComponents } from "../../../../Core/Contexts/useContentComponents";
import { LayoutsRegistry } from "../../../../Core/Registries/LayoutsRegistry";
import { TitlesRegistry } from "../../../../Core/Registries/TitlesRegistry";
import type { Page } from "../../../../Core/Types";
import { resolveRatios } from "../../../Functions/Layout/resolveRatios";
import { ErrorBoundary } from "../../1-Atoms/08-ErrorBoundary/ErrorBoundary";
import { RegionContent } from "../04-RegionContent/RegionContent";
import styles from "./PageView.module.css";

interface Props {
  page: Page;
  id: string;
  // スライドモードでは、Title がなくても、Title の場所を確保する
  shouldReserveTitleSpace?: boolean;
}

const FALLBACK_LAYOUT_NAME = "columns";
const FALLBACK_CARD_NAME = "NormalCard";

// md の1ページを、Title、Layout、領域のカードで描く
export const PageView = ({ page, id, shouldReserveTitleSpace = false }: Props) => {
  const { setting } = useTheme();
  const registry = useContentComponents();
  const regionCount = page.regions.length;
  const layoutName = page.layout?.name ?? (regionCount > 1 ? setting.page.defaultLayout : undefined);
  const LayoutComponent = layoutName
    ? (LayoutsRegistry[layoutName] ?? LayoutsRegistry[FALLBACK_LAYOUT_NAME])
    : null;
  const TitleComponent = TitlesRegistry[setting.theme.title];

  // 領域の比率を整える。使えないときは、警告を出して、等分にする
  const isGrid = layoutName === "grid";

  const { ratios, warning } = useMemo(() => {
    // grid は、比率ではなく、列の数を書く(\Layout(grid, 3))
    const resolved = resolveRatios(isGrid ? [] : (page.layout?.ratios ?? []), regionCount);
    const isUnknownLayout = layoutName !== undefined && !(layoutName in LayoutsRegistry);

    return {
      ratios: resolved.ratios,
      warning: isUnknownLayout
        ? `Layout「${layoutName}」は登録されていません。${FALLBACK_LAYOUT_NAME} を使います`
        : resolved.warning,
    };
  }, [page.layout, regionCount, layoutName, isGrid]);

  useEffect(() => {
    if (warning) console.warn(`${id}: ${warning}`);
  }, [warning, id]);

  // 領域ごとに、カードで内容をまとめる
  const regions = page.regions.map((region, index) => {
    const cardName = region.cardName ?? setting.page.defaultCard ?? FALLBACK_CARD_NAME;
    const CardComponent = registry[cardName] ?? registry[FALLBACK_CARD_NAME];

    return (
      <ErrorBoundary key={index} name={cardName}>
        <CardComponent props={region.cardProps} text="" items={null}>
          <RegionContent content={region.content} />
        </CardComponent>
      </ErrorBoundary>
    );
  });

  // \Page(title=hidden) のページは、Title の場所もなくして、全面を使う
  const isTitleHidden = page.options.title === "hidden";
  const hasTitleBand = !isTitleHidden && (page.title !== null || shouldReserveTitleSpace);

  return (
    <section id={id} className={styles.page}>
      {hasTitleBand && (
        <div className={shouldReserveTitleSpace ? styles.reservedTitleBand : styles.titleBand}>
          {page.title !== null && TitleComponent && <TitleComponent>{page.title}</TitleComponent>}
        </div>
      )}

      <div className={styles.body}>
        {LayoutComponent && regionCount > 1 ? (
          <LayoutComponent ratios={ratios} args={page.layout?.ratios ?? []} regions={regions} />
        ) : (
          regions
        )}
      </div>
    </section>
  );
};
