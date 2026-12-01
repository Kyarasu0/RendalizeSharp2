import { isEnabled } from "../Setting/isEnabled";

// ページ番号を出すか(Setting の pageNumber が on で、最初のページは、pageNumberOnFirstPage が off なら出さない)
export const shouldShowPageNumber = (slideSetting: Record<string, string>, pageIndex: number): boolean => {
  if (!isEnabled(slideSetting.pageNumber)) return false;

  const isHiddenOnFirstPage = slideSetting.pageNumberOnFirstPage?.trim().toLowerCase() === "off";
  return !(pageIndex === 0 && isHiddenOnFirstPage);
};
