import { describe, expect, it } from "vitest";
import { findEffectForKey, findReservedKeys } from "../Interaction/bindEffectKeys";
import { computeDrumRollHits } from "./computeDrumRollHits";
import { activeSteps, finishStep, startRun } from "./effectRuns";
import { EffectPlanError, parseEffectPlan } from "./parseEffectPlan";
import { parsePercent } from "./parsePercent";

describe("parseEffectPlan", () => {
  it("1つの効果と、その引数を読む", () => {
    expect(parseEffectPlan("Confetti(x=30%, y=70%)")).toEqual([
      [{ name: "Confetti", props: { x: "30%", y: "70%" } }],
    ]);
  });

  it("> で、順に実行する段に分ける", () => {
    expect(parseEffectPlan("DrumRoll > Confetti")).toEqual([
      [{ name: "DrumRoll", props: {} }],
      [{ name: "Confetti", props: {} }],
    ]);
  });

  it("+ で、同時に動かすステップに分ける", () => {
    expect(parseEffectPlan("Confetti + Sound(src=a.mp3)")).toEqual([
      [
        { name: "Confetti", props: {} },
        { name: "Sound", props: { src: "a.mp3" } },
      ],
    ]);
  });

  it("引数の中の + や > では、分けない", () => {
    expect(parseEffectPlan("OverlayImage(src=a+b.png)")).toEqual([
      [{ name: "OverlayImage", props: { src: "a+b.png" } }],
    ]);
  });

  it("空の指定は、空にする", () => {
    expect(parseEffectPlan("")).toEqual([]);
  });

  it("効果の名前として読めないときは、エラーにする", () => {
    expect(() => parseEffectPlan("1abc")).toThrow(EffectPlanError);
    expect(() => parseEffectPlan("Confetti(")).toThrow(EffectPlanError);
  });
});

describe("parsePercent", () => {
  it("% と数を、0〜1 にする", () => {
    expect(parsePercent("50%", 0)).toBe(0.5);
    expect(parsePercent("0.25", 0)).toBe(0.25);
  });

  it("0〜1 の外は、端に寄せる", () => {
    expect(parsePercent("150%", 0)).toBe(1);
    expect(parsePercent("-10%", 0.5)).toBe(0);
  });

  it("読めないとき、書いていないときは、既定の値にする", () => {
    expect(parsePercent("abc", 0.3)).toBe(0.3);
    expect(parsePercent(undefined, 0.7)).toBe(0.7);
  });
});

describe("effectRuns", () => {
  const plan = parseEffectPlan("A + B > C");

  it("最初の段から始める", () => {
    const run = startRun(1, plan);
    expect(run && activeSteps(run).map((step) => step.name)).toEqual(["A", "B"]);
  });

  it("同じ段のステップが、すべて終わってから、次の段へ進む", () => {
    const first = startRun(1, plan);
    const afterOne = first && finishStep(first);
    expect(afterOne && activeSteps(afterOne).map((step) => step.name)).toEqual(["A", "B"]);

    const afterBoth = afterOne && finishStep(afterOne);
    expect(afterBoth && activeSteps(afterBoth).map((step) => step.name)).toEqual(["C"]);
  });

  it("最後の段が終わると、null になる", () => {
    const run = startRun(1, parseEffectPlan("A"));
    expect(run && finishStep(run)).toBeNull();
  });

  it("中身がない指定は、始めない", () => {
    expect(startRun(1, [])).toBeNull();
  });
});

describe("computeDrumRollHits", () => {
  const hits = computeDrumRollHits(2000);

  it("だんだん速く、強くなる", () => {
    const firstInterval = hits[1].atMs - hits[0].atMs;
    const lastInterval = hits[hits.length - 2].atMs - hits[hits.length - 3].atMs;

    expect(lastInterval).toBeLessThan(firstInterval);
    expect(hits[hits.length - 2].gain).toBeGreaterThan(hits[0].gain);
  });

  it("最後に、強く1回叩く", () => {
    expect(hits[hits.length - 1]).toEqual({ atMs: 2000, gain: 1 });
  });

  it("時刻は、増えていく", () => {
    const times = hits.map((hit) => hit.atMs);
    expect([...times].sort((a, b) => a - b)).toEqual(times);
  });
});

describe("findEffectForKey", () => {
  const keys = { "1": "DrumRoll > Confetti", a: "Confetti" };
  const press = (key: string, modifiers = {}) => ({
    key,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    ...modifiers,
  });

  it("押されたキーに割り当てた効果を返す", () => {
    expect(findEffectForKey(keys, press("1"))).toBe("DrumRoll > Confetti");
  });

  it("1文字のキーは、大文字と小文字を区別しない", () => {
    expect(findEffectForKey(keys, press("A"))).toBe("Confetti");
  });

  it("割り当てがないキーは、null にする", () => {
    expect(findEffectForKey(keys, press("z"))).toBeNull();
  });

  it("Ctrl、Command、Alt との組み合わせは、使わない", () => {
    expect(findEffectForKey(keys, press("1", { ctrlKey: true }))).toBeNull();
    expect(findEffectForKey(keys, press("1", { metaKey: true }))).toBeNull();
  });

  it("ページ送りのキーは、割り当てても動かない", () => {
    expect(findEffectForKey({ ArrowRight: "Confetti", " ": "Confetti" }, press("ArrowRight"))).toBeNull();
    expect(findReservedKeys({ ArrowRight: "Confetti", "1": "Confetti" })).toEqual(["ArrowRight"]);
  });
});
