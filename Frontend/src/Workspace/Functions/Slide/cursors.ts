// Setting の cursor(TapRipple, Laser, Marker のような、カンマ区切り)から、使えるカーソルの一覧を作る
//   登録されていない名前と、タッチの画面で使えない名前は、除く
export const selectCursorOptions = (
  settingValue: string | undefined,
  registeredNames: string[],
  hoverOnlyNames: ReadonlySet<string>,
  canHover: boolean,
): string[] =>
  (settingValue ?? "")
    .split(",")
    .map((name) => name.trim())
    .filter(
      (name, index, names) =>
        registeredNames.includes(name) &&
        names.indexOf(name) === index &&
        (canHover || !hoverOnlyNames.has(name)),
    );
