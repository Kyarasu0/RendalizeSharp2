import { useEffect, useState } from "react";

const IMAGE_FOLDER = "Samples/Images/";

// 最初から入っている画像の path を、一覧のファイル(images.json)から読む
export const useBuiltInImages = (): string[] => {
  const [paths, setPaths] = useState<string[]>([]);

  useEffect(() => {
    let isCancelled = false;

    fetch(`${import.meta.env.BASE_URL}${IMAGE_FOLDER}images.json`)
      .then((response) => (response.ok ? (response.json() as Promise<unknown>) : []))
      .then((names) => {
        if (isCancelled || !Array.isArray(names)) return;
        setPaths(names.filter((name): name is string => typeof name === "string").map((name) => IMAGE_FOLDER + name));
      })
      .catch(() => undefined);

    return () => {
      isCancelled = true;
    };
  }, []);

  return paths;
};
