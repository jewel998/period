import { describe, expect, it } from "vitest";

import { pickVoice, splitSentences } from "./speech.ts";

const voice = (lang: string, localService: boolean, isDefault = false) => ({
  lang,
  localService,
  default: isDefault,
});

describe("pickVoice", () => {
  it("never picks a voice that is not on the device", () => {
    expect(pickVoice([voice("en-US", false)], "en")).toBeNull();
  });

  it("needs a voice that speaks the language", () => {
    expect(pickVoice([voice("fr-FR", true)], "en")).toBeNull();
  });

  it("prefers the same region, then the default, then any", () => {
    const gb = voice("en-GB", true);
    const us = voice("en-US", true, true);
    const au = voice("en-AU", true);
    expect(pickVoice([us, gb, au], "en-GB")).toBe(gb);
    expect(pickVoice([au, us], "en-IN")).toBe(us);
    expect(pickVoice([au], "en")).toBe(au);
  });

  it("reads underscores in language tags that some systems use", () => {
    const hi = voice("hi_IN", true);
    expect(pickVoice([hi], "hi")).toBe(hi);
  });
});

describe("splitSentences", () => {
  it("splits at full stops, question marks and the danda", () => {
    expect(splitSentences("Six days. Expected Dec 14 to 16! Why? ठीक है।और")).toEqual([
      "Six days.",
      "Expected Dec 14 to 16!",
      "Why?",
      "ठीक है।",
      "और",
    ]);
  });

  it("gives nothing for nothing", () => {
    expect(splitSentences("  ")).toEqual([]);
  });
});
