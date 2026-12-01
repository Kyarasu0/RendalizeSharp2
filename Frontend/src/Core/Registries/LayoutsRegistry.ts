import type { LayoutComponent } from "../ComponentTypes";
import { ColumnsLayout } from "../../Workspace/Components/4-Layouts/01-ColumnsLayout/ColumnsLayout";
import { GridLayout } from "../../Workspace/Components/4-Layouts/03-GridLayout/GridLayout";
import { RowsLayout } from "../../Workspace/Components/4-Layouts/02-RowsLayout/RowsLayout";

// \Layout(columns, ...) の名前から引ける、レイアウト
export const LayoutsRegistry: Record<string, LayoutComponent> = {
  columns: ColumnsLayout,
  rows: RowsLayout,
  grid: GridLayout,
};
