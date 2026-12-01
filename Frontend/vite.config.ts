import path from "node:path";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// 階層の番号と部品の番号から、CSS のクラス名を作る(例: c101-Marker-marker)
const generateScopedName = (className: string, filename: string): string => {
  const fileName = path.basename(filename.split("?")[0]).replace(/\.module\.css$/, "");
  const numberedMatch = filename.match(/Components\/(\d)-[^/]+\/(\d{2})-[^/]+\//);

  // 番号つきの部品は、ID を先頭につける
  if (numberedMatch) {
    return `c${numberedMatch[1]}${numberedMatch[2]}-${fileName}-${className}`;
  }

  // 番号のない部品(Theme、Modes)は、ファイル名だけをつける
  return `${fileName}-${className}`;
};

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  // GitHub Pages の公開先(Kyarasu0.github.io/RendalizeSharp2/)に合わせる
  base: command === "build" ? "/RendalizeSharp2/" : "/",
  plugins: [react()],
  css: {
    modules: {
      generateScopedName,
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
}));
