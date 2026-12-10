import { describe, expect, it } from "vitest";

import { START_PATIENCE_MS, createSpeaker, type SpeakerState } from "./speaker.ts";
import type { VoiceInfo } from "./speech.ts";

type Listener = () => void;

class FakeUtterance {
  voice: VoiceInfo | null = null;
  lang = "";
  private listeners = new Map<string, Listener[]>();
  constructor(readonly text: string) {}
  addEventListener(type: "start" | "end" | "error", listener: Listener) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
  }
  fire(type: "start" | "end" | "error") {
    for (const listener of this.listeners.get(type) ?? []) listener();
  }
}

/** A speaker that records what it is asked to do, and a clock the test moves by hand. */
function setup() {
  const spoken: FakeUtterance[] = [];
  const log: string[] = [];
  const synth = {
    speaking: false,
    pending: false,
    paused: false,
    speak: (u: FakeUtterance) => {
      log.push(`speak:${u.text}`);
      spoken.push(u);
    },
    cancel: () => {
      log.push("cancel");
      synth.speaking = false;
      synth.pending = false;
    },
    resume: () => {
      log.push("resume");
      synth.paused = false;
    },
  };
  const timers: { at: number; run: () => void; live: boolean }[] = [];
  let now = 0;
  const states: SpeakerState[] = [];
  const speaker = createSpeaker<VoiceInfo, FakeUtterance>({
    synth,
    makeUtterance: (text) => new FakeUtterance(text),
    later: (run, ms) => {
      const timer = { at: now + ms, run, live: true };
      timers.push(timer);
      return () => {
        timer.live = false;
      };
    },
    onState: (s) => states.push(s),
  });
  const advance = (ms: number) => {
    now += ms;
    for (const t of timers) {
      if (t.live && t.at <= now) {
        t.live = false;
        t.run();
      }
    }
  };
  return { speaker, synth, spoken, log, states, advance };
}

const voice: VoiceInfo = { lang: "en-GB", localService: true };

describe("reading aloud", () => {
  it("speaks each sentence with the voice, starts at once when nothing is being read, and ends idle", () => {
    const { speaker, spoken, states, log } = setup();
    speaker.speak("One. Two.", voice);
    expect(log).toEqual(["speak:One.", "speak:Two."]);
    expect(spoken.map((u) => [u.voice, u.lang])).toEqual([
      [voice, "en-GB"],
      [voice, "en-GB"],
    ]);
    spoken[0]?.fire("start");
    spoken[1]?.fire("end");
    expect(states).toEqual(["speaking", "idle"]);
  });

  it("does not stop and start in the same moment when it is already reading, because an iPhone drops that", () => {
    const { speaker, synth, log, advance } = setup();
    speaker.speak("First.", voice);
    synth.speaking = true;
    log.length = 0;
    speaker.speak("Second.", voice);
    expect(log).toEqual(["cancel"]);
    advance(100);
    expect(log).toEqual(["cancel", "speak:Second."]);
  });

  it("resumes a speaker that was left paused", () => {
    const { speaker, synth, log, advance } = setup();
    synth.paused = true;
    speaker.speak("Hello.", voice);
    advance(100);
    expect(log).toContain("resume");
    expect(log.at(-1)).toBe("speak:Hello.");
  });

  it("is not ended by the error a stopped reading reports after a new one has begun", () => {
    const { speaker, synth, spoken, states, advance } = setup();
    speaker.speak("Old.", voice);
    const old = spoken[0];
    synth.speaking = true;
    speaker.speak("New.", voice);
    advance(100);
    old?.fire("error");
    expect(states.at(-1)).toBe("speaking");
    spoken.at(-1)?.fire("start");
    spoken.at(-1)?.fire("end");
    expect(states.at(-1)).toBe("idle");
  });

  it("says it failed when nothing starts, and stops the speaker", () => {
    const { speaker, states, log, advance } = setup();
    speaker.speak("Silent.", voice);
    advance(START_PATIENCE_MS - 1);
    expect(states.at(-1)).toBe("speaking");
    advance(2);
    expect(states.at(-1)).toBe("failed");
    expect(log.at(-1)).toBe("cancel");
  });

  it("does not call it a failure once speech has started, however long it takes", () => {
    const { speaker, spoken, states, advance } = setup();
    speaker.speak("A long one.", voice);
    spoken[0]?.fire("start");
    advance(START_PATIENCE_MS * 5);
    expect(states.at(-1)).toBe("speaking");
  });

  it("reports an error before anything was heard as a failure, and one during speech as the end", () => {
    const first = setup();
    first.speaker.speak("Hi.", voice);
    first.spoken[0]?.fire("error");
    expect(first.states.at(-1)).toBe("failed");

    const second = setup();
    second.speaker.speak("Hi.", voice);
    second.spoken[0]?.fire("start");
    second.spoken[0]?.fire("error");
    expect(second.states.at(-1)).toBe("idle");
  });

  it("stops on request, and ignores what the stopped reading says afterwards", () => {
    const { speaker, spoken, states, log } = setup();
    speaker.speak("One. Two.", voice);
    speaker.stop();
    expect(log.at(-1)).toBe("cancel");
    spoken[1]?.fire("end");
    spoken[0]?.fire("error");
    expect(states).toEqual(["speaking", "idle"]);
  });

  it("does nothing for text with no sentence", () => {
    const { speaker, log, states } = setup();
    speaker.speak("   ", voice);
    expect(log).toEqual([]);
    expect(states).toEqual([]);
  });
});
