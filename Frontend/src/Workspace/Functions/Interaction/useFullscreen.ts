import { useCallback, useEffect, useState } from "react";

// 画面全体(全画面)にする、戻す。Esc で戻るのは、ブラウザが受け持つ。
// 全画面に対応していない画面(iPhone の Safari など)では、isSupported が false になる
export const useFullscreen = () => {
  const [isFullscreen, setIsFullscreen] = useState(
    () => document.fullscreenElement !== null,
  );
  const isSupported = document.fullscreenEnabled === true;

  // Esc などで抜けたときも、状態を合わせる
  useEffect(() => {
    const sync = () => setIsFullscreen(document.fullscreenElement !== null);
    document.addEventListener("fullscreenchange", sync);

    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const toggle = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      // 拒否されることがある(ブラウザの設定など)。そのときは、何も起きなくてよい
      void document.documentElement.requestFullscreen().catch(() => undefined);
    }
  }, []);

  return { isFullscreen, isSupported, toggle };
};
