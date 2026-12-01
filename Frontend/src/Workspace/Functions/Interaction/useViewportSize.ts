import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
};

const getWidth = () => window.innerWidth;
const getHeight = () => window.innerHeight;

// 画面の大きさ(窓を変えると、更新される)
export const useViewportSize = (): { width: number; height: number } => ({
  width: useSyncExternalStore(subscribe, getWidth),
  height: useSyncExternalStore(subscribe, getHeight),
});
