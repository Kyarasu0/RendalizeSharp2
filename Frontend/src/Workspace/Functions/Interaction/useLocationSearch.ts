import { useSyncExternalStore } from "react";

const NAVIGATE_EVENT = "rendalize:navigate";

const subscribe = (onChange: () => void): (() => void) => {
  window.addEventListener("popstate", onChange);
  window.addEventListener(NAVIGATE_EVENT, onChange);

  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(NAVIGATE_EVENT, onChange);
  };
};

// いまのアドレスの ?以降(?file=file1&mode=slide など)。戻る、進むや、navigateToSearch で変わったら、更新する
export const useLocationSearch = (): string => useSyncExternalStore(subscribe, () => window.location.search);

// ページを読み込み直さずに、アドレスの ?以降 を変える(戻るボタンで、前のアドレスに戻れる)
export const navigateToSearch = (search: string): void => {
  window.history.pushState(null, "", `${window.location.pathname}${search}`);
  window.dispatchEvent(new Event(NAVIGATE_EVENT));
};

// ?file= を、指定した名前に変える(null なら、?file= を消して、ホームに戻る)。?mode= などは、そのまま残す
export const navigateToFile = (file: string | null): void => {
  const params = new URLSearchParams(window.location.search);

  if (file === null) params.delete("file");
  else params.set("file", file);

  const search = params.toString();
  navigateToSearch(search === "" ? "" : `?${search}`);
};
