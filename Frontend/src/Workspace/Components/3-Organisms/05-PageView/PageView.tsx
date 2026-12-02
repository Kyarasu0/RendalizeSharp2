import { useEffect, useMemo } from "react";
import { useTheme } from "../../../../Core/Contexts/ThemeContext";
import { useContentComponents } from "../../../../Core/Contexts/useContentComponents";
import { LayoutsRegistry } from "../../../../Core/Registries/LayoutsRegistry";
import { useThemeParts } from "../../../../Core/Contexts/useThemeParts";
import type { Page } from "../../../../Core/Types";
import { resolvePaletteValue } from "../../../Functions/Palette/resolvePaletteValue";
import { resolveRatios } from "../../../Functions/Layout/resolveRatios";
import { FitBox } from "../../1-Atoms/10-FitBox/FitBox";
import { ErrorBoundary } from "../../1-Atoms/08-ErrorBoundary/ErrorBoundary";
import { RegionContent } from "../04-RegionContent/RegionContent";
import styles from "./PageView.module.css";

interface Props {
  page: Page;
  id: string;
  // スライドモードで、ページ番号を出すときは、下に、ページ番号の場所を空ける
  shouldReserveFooterSpace?: boolean;
}

const FALLBACK_LAYOUT_NAME = "columns";
const FALLBACK_CARD_NAME = "NormalCard";

// md の1ページを、Title、Layout、領域のカードで描く
export const PageView = ({ page, id, shouldReserveFooterSpace = false }: Props) => {
  const { setting, fontSizePalette } = useTheme();
  const registry = useContentComponents();
  const themeParts = useThemeParts();
  const regionCount = page.regions.length;
  const layoutName = page.layout?.name ?? (regionCount > 1 ? setting.page.defaultLayout : undefined);
  const LayoutComponent = layoutName
    ? (LayoutsRegistry[layoutName] ?? LayoutsRegistry[FALLBACK_LAYOUT_NAME])
    : null;
  const TitleComponent = themeParts.titles[setting.theme.title];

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

  // Title があるページだけ、上に Title の場所を空ける。
  // \Layout(..., title=hidden) か \Page(title=hidden) と書くと、Title があっても出さない
  const isTitleHidden = page.layout?.options.title === "hidden" || page.options.title === "hidden";
  const hasTitleBand = page.title !== null && !isTitleHidden;
  // 題名の大きさは、Setting の titleSize(文字サイズパレットの名前か、1.5rem のような値)で決める
  const titleSize = setting.page.titleSize
    ? resolvePaletteValue(setting.page.titleSize, "font-size", fontSizePalette)
    : undefined;

  return (
    <section id={id} className={styles.page}>
      {hasTitleBand && (
        <div className={styles.titleBand}>
          {page.title !== null && TitleComponent && <TitleComponent size={titleSize}>{page.title}</TitleComponent>}
        </div>
      )}

      {/* 本文だけを、1枚に収まらないときに縮める(題名とページ番号の余白は、いつも同じ大きさ) */}
      <div className={styles.body}>
        <FitBox resetKey={`${id}:${page.title}:${regionCount}:${hasTitleBand}`}>
          {LayoutComponent && regionCount > 1 ? (
            <LayoutComponent ratios={ratios} args={page.layout?.ratios ?? []} regions={regions} />
          ) : (
            regions
          )}
        </FitBox>
      </div>

      {shouldReserveFooterSpace && <div className={styles.footerBand} />}
    </section>
  );
};
