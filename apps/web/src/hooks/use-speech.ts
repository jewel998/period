import { useEffect, useSyncExternalStore } from "react";

import { createSpeaker, type SpeakerState } from "../utils/speaker.ts";
import { pickVoice } from "../utils/speech.ts";

const supported = typeof window !== "undefined" && "speechSynthesis" in window;

/** What the speaker is doing. It is shared, because the browser has one speaker for the whole page. */
let state: SpeakerState = "idle";
const stateListeners = new Set<() => void>();

function setState(next: SpeakerState) {
  state = next;
  for (const listener of stateListeners) listener();
}

const subscribeState = (listener: () => void) => {
  stateListeners.add(listener);
  return () => void stateListeners.delete(listener);
};

const speaker = supported
  ? createSpeaker<SpeechSynthesisVoice, SpeechSynthesisUtterance>({
      synth: speechSynthesis,
      makeUtterance: (text) => new SpeechSynthesisUtterance(text),
      later: (run, ms) => {
        const id = setTimeout(run, ms);
        return () => clearTimeout(id);
      },
      onState: setState,
    })
  : null;

/** The voices on the device. The list only changes when voices arrive, so a screen is not drawn again for nothing. */
let voices: readonly SpeechSynthesisVoice[] = [];
const voiceListeners = new Set<() => void>();

function refreshVoices() {
  const found = speechSynthesis.getVoices();
  if (found.length === voices.length) return;
  voices = found;
  for (const listener of voiceListeners) listener();
}

/**
 * Voices arrive some time after the page opens. Most browsers say so with `voiceschanged`, but Safari on an iPhone lists
 * them a moment after the first request and does not always say so, so the list is also looked at a few times a second
 * until there is a voice.
 */
const subscribeVoices = (listener: () => void) => {
  voiceListeners.add(listener);
  speechSynthesis.addEventListener("voiceschanged", refreshVoices);
  refreshVoices();
  let looks = 0;
  const timer = setInterval(() => {
    refreshVoices();
    looks += 1;
    if (voices.length > 0 || looks >= 24) clearInterval(timer);
  }, 250);
  return () => {
    voiceListeners.delete(listener);
    speechSynthesis.removeEventListener("voiceschanged", refreshVoices);
    clearInterval(timer);
  };
};
const noSubscription = () => () => undefined;

/**
 * Reading text aloud with the device's own voices. `available` is false when the browser cannot speak or has no voice on
 * the device for the language, and then nothing should be offered. Reading only starts when `speak` is called, one
 * sentence at a time, and `stop` ends it. `failed` is true when a reading never began, which on a phone usually means
 * the voice is not downloaded or the phone is on silent, so the screen can say so. Nothing is sent over the network,
 * because only voices on the device are used.
 */
export function useSpeech(language: string) {
  const list = useSyncExternalStore(
    supported ? subscribeVoices : noSubscription,
    () => voices,
    () => [],
  );
  const current = useSyncExternalStore(
    subscribeState,
    () => state,
    () => "idle" as const,
  );
  const voice = list.length > 0 ? pickVoice(list, language) : null;

  // A page that is left stops talking.
  useEffect(
    () => () => {
      if (speaker && state === "speaking") speaker.stop();
    },
    [],
  );

  return {
    available: voice !== null,
    speaking: current === "speaking",
    failed: current === "failed",
    speak: (text: string) => {
      if (speaker && voice) speaker.speak(text, voice);
    },
    stop: () => speaker?.stop(),
  };
}
