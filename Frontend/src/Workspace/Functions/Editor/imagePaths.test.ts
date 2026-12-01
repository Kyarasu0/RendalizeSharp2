import { describe, expect, it } from "vitest";
import { formatImageReference, isImagePath, makePastedImagePath, pickImageFolder } from "./imagePaths";

describe("imagePaths", () => {
  it("画像かどうかは、拡張子で決める", () => {
    expect(isImagePath("a/B.PNG")).toBe(true);
    expect(isImagePath("a.mp3")).toBe(false);
  });

  it("貼り付けた画像は、zip にある画像と同じフォルダに入れる(なければ images)", () => {
    expect(pickImageFolder(["x/photos/a.png", "x/b.md"])).toBe("x/photos");
    expect(pickImageFolder(["a.png"])).toBe("");
    expect(pickImageFolder(["a.md"])).toBe("images");
    expect(pickImageFolder([])).toBe("images");
  });

  it("貼り付けた画像の名前は、日付と時刻で決め、同じ名前なら番号を足す", () => {
    const now = new Date(2026, 11, 2, 9, 5, 7);

    expect(makePastedImagePath("images", "image/png", now, [])).toBe("images/pasted-20261202-090507.png");
    expect(makePastedImagePath("", "image/jpeg", now, [])).toBe("pasted-20261202-090507.jpg");
    expect(makePastedImagePath("images", "image/png", now, ["images/pasted-20261202-090507.png"])).toBe(
      "images/pasted-20261202-090507-2.png",
    );
  });

  it("md には ![](path)、Setting とコードには path を入れる", () => {
    expect(formatImageReference("images/a.png", "markdown")).toBe("![](images/a.png)");
    expect(formatImageReference("images/a.png", "setting")).toBe("images/a.png");
  });
});
