import { splitSentences, type VoiceInfo } from "./speech.ts";

/** What the speaker needs from one piece of speech. The browser's own utterance has all of it. */
export interface UtteranceLike<V> {
  voice: V | null;
  lang: string;
  addEventListener: (type: "start" | "end" | "error", listener: () => void) => void;
}

/** What the speaker needs from the browser's speaker. */
export interface SynthLike<U> {
  readonly speaking: boolean;
  readonly pending: boolean;
  readonly paused: boolean;
  speak: (utterance: U) => void;
  cancel: () => void;
  resume: () => void;
}

export type SpeakerState = "idle" | "speaking" | "failed";

export interface SpeakerDeps<V, U extends UtteranceLike<V>> {
  synth: SynthLike<U>;
  makeUtterance: (text: string) => U;
  /** Runs `run` after `ms` milliseconds. It gives back a way to cancel it. */
  later: (run: () => void, ms: number) => () => void;
  onState: (state: SpeakerState) => void;
}

/** How long reading may take to begin before it is taken as not working on this device. */
export const START_PATIENCE_MS = 4000;
/** The pause between stopping one reading and starting the next, because some browsers drop a reading started at once. */
const SETTLE_MS = 60;

/**
 * Reads text aloud one sentence at a time and tells the screen what is happening. It is made for the ways phones
 * misbehave:
 * - A reading started in the same moment as the last one was stopped is silently dropped on an iPhone, so it waits a
 *   moment first, and starts at once when nothing is being read.
 * - The browser may throw an utterance away before it has ended, and its "end" never comes, so each is held until done.
 * - A stopped reading reports an error later on, and that must not end the reading that replaced it.
 * - A speaker left paused is resumed.
 * - A reading that has not begun after a few seconds is stopped and reported as `failed`, so the screen can say so and
 *   the button is not left pretending.
 */
export function createSpeaker<V extends VoiceInfo, U extends UtteranceLike<V>>(
  deps: SpeakerDeps<V, U>,
) {
  const { synth, makeUtterance, later, onState } = deps;
  let generation = 0;
  let held: U[] = [];
  let cancelTimer: (() => void) | null = null;

  const clearTimer = () => {
    cancelTimer?.();
    cancelTimer = null;
  };

  function finish(state: SpeakerState) {
    clearTimer();
    held = [];
    onState(state);
  }

  function begin(sentences: string[], voice: V, mine: number) {
    if (synth.paused) synth.resume();
    onState("speaking");
    let started = false;
    held = sentences.map((sentence, index) => {
      const utterance = makeUtterance(sentence);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.addEventListener("start", () => {
        if (mine !== generation) return;
        started = true;
        clearTimer();
      });
      if (index === sentences.length - 1) {
        utterance.addEventListener("end", () => {
          if (mine === generation) finish("idle");
        });
      }
      utterance.addEventListener("error", () => {
        if (mine === generation) finish(started ? "idle" : "failed");
      });
      return utterance;
    });
    for (const utterance of held) synth.speak(utterance);
    clearTimer();
    cancelTimer = later(() => {
      if (mine !== generation || started) return;
      synth.cancel();
      finish("failed");
    }, START_PATIENCE_MS);
  }

  return {
    speak(text: string, voice: V) {
      const sentences = splitSentences(text);
      if (sentences.length === 0) return;
      generation += 1;
      const mine = generation;
      clearTimer();
      held = [];
      if (synth.speaking || synth.pending || synth.paused) {
        synth.cancel();
        onState("speaking");
        cancelTimer = later(() => begin(sentences, voice, mine), SETTLE_MS);
      } else {
        begin(sentences, voice, mine);
      }
    },
    stop() {
      generation += 1;
      synth.cancel();
      finish("idle");
    },
  };
}
