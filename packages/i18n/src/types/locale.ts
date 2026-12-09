export type LocaleStatus = "released" | "beta";

export type LocaleInfo = {
  /** Language only, except Chinese, which is split by script (zh-Hans, zh-Hant). */
  id: string;
  /** The language's own name, shown in the picker. */
  nativeName: string;
  dir: "ltr" | "rtl";
  /** Writing system, used for font stacks and for turning off tracking where it breaks shaping. */
  script: "latin" | "cjk" | "other";
  status: LocaleStatus;
};
