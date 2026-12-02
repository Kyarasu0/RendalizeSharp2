import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { compileComponents } from "../../Workspace/Functions/Zip/compileComponents";
import { createModuleHost } from "../../Workspace/Functions/Zip/moduleHost";
import { ZipContext } from "./ZipContext";
import type { ZipState } from "./ZipContext";
import { useThemeParts } from "./useThemeParts";

const Probe = () => {
  const parts = useThemeParts();
  const Title = parts.titles.MyTitle;
  const Background = parts.backgrounds.MyBackground;

  return createElement(
    "div",
    null,
    createElement(Title, null, "題名"),
    createElement(Background, { props: {} }),
    Object.keys(parts.titles).includes("NormalTitle") ? "組み込みも残る" : "消えた",
  );
};

describe("useThemeParts", () => {
  it("zip の部品を、Setting の title や background で選べる(組み込みも残る)", async () => {
    const { components, errors } = await compileComponents(
      {
        "Theme/Titles/MyTitle.tsx": "export const MyTitle = ({ children }) => <h1>★{children}</h1>;",
        "Theme/Backgrounds/MyBackground.tsx": "export const MyBackground = () => <i>bg</i>;",
      },
      {},
      createModuleHost(),
    );
    expect(errors).toEqual([]);

    const zip = { bundle: { components } } as unknown as ZipState;
    const html = renderToStaticMarkup(createElement(ZipContext.Provider, { value: zip }, createElement(Probe)));

    expect(html).toBe("<div><h1>★題名</h1><i>bg</i>組み込みも残る</div>");
  });
});
