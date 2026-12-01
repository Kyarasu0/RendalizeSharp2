const ENABLED_VALUES = ["○", "on", "true", "yes", "1"];

// Setting の「あり / なし」を読む(on、true、yes、1、○ が「あり」)
export const isEnabled = (value: string | undefined): boolean =>
  ENABLED_VALUES.includes((value ?? "").trim().toLowerCase());
