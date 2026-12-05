import type { ComponentType, ReactNode } from "react";
import type { Props } from "./Types";

// md から呼べるコンポーネント(Paragraph、Marker、CheckList、NormalCard など)
export interface ContentComponentProps {
  props: Props;
  // 中身の文字だけ(:Rocket: の Rocket のように、名前として使うとき)
  text: string;
  children: ReactNode;
  // 行頭型の記号でまとめた、複数の行(リストなど)
  items: ReactNode[] | null;
  // 行頭型の記号でまとめた行を、「|」でセルに分けたもの(表のため。Table のときだけ入る)
  rows?: TableRowData[] | null;
}

// 表の1行(cells は描いた中身、texts は文字だけ)
export interface TableRowData {
  cells: ReactNode[];
  texts: string[];
}

export type ContentComponent = ComponentType<ContentComponentProps>;

// レイアウト(領域を並べる)
export interface LayoutProps {
  ratios: number[];
  // \Layout(名前, ...) の、名前のあとに書いたもの(grid の列の数など)
  args: string[];
  regions: ReactNode[];
}

export type LayoutComponent = ComponentType<LayoutProps>;

// Title
export interface TitleProps {
  children: ReactNode;
  // 題名の文字の大きさ(CSS の値。Setting の titleSize から決まる。なければ、部品の標準の大きさ)
  size?: string;
}

export type TitleComponent = ComponentType<TitleProps>;

// ヘッダー(Web モード)
export interface HeaderSection {
  id: string;
  title: string;
}

export interface HeaderProps {
  serviceName: string;
  sections: HeaderSection[];
  // エディタを開く(ヘッダーのボタンから)
  onOpenEditor: () => void;
  // いま開いている、作りかけの名前(なければ null)
  draftName: string | null;
  // スライドモードに切り替える
  onSwitchMode: () => void;
}

export type HeaderComponent = ComponentType<HeaderProps>;

// 背景(Setting に ImageBackground(src=a.png) のように書いた引数を受け取る)
export interface BackgroundProps {
  props: Props;
}

export type BackgroundComponent = ComponentType<BackgroundProps>;

// ページの切り替えの動き(trigger が変わると、動く)
export interface TransitionProps {
  trigger: number;
  children: ReactNode;
}

export type TransitionComponent = ComponentType<TransitionProps>;

// 効果(紙吹雪、ドラムロールなど)。終わったら、onDone を呼ぶ
export interface EffectProps {
  props: Props;
  onDone: () => void;
}

export type EffectComponent = ComponentType<EffectProps>;

// スライドモードの操作盤
export interface RemoteProps {
  onPrevious: () => void;
  onNext: () => void;
  onOpenEditor: () => void;
  // Web モードに切り替える
  onSwitchMode: () => void;
  // PDF(印刷)と、PPTX の書き出し。isExporting は、PPTX を作っている間
  onExportPdf: () => void;
  onExportPptx: () => void;
  isExporting: boolean;
  // カーソルの選択。cursorOptions は選べる名前の一覧(空なら、選ぶ部品を出さない)、cursorName はいま使っている名前(なしは null)
  cursorOptions: string[];
  cursorName: string | null;
  onSelectCursor: (name: string | null) => void;
  // 明暗の切り替え(切り替え先のパレットがないときは null)
  onToggleAltPalette: (() => void) | null;
  isAltPalette: boolean;
  currentIndex: number;
  pageCount: number;
}

export type RemoteComponent = ComponentType<RemoteProps>;
