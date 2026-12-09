import { useEffect, useSyncExternalStore } from "react";

import { pickVoice, splitSentences } from "../utils/speech.ts";

/** Whether the app is reading now. It is shared, because the browser has one speaker for the whole page. */
let speaking = false;
const speakingListeners = new Set<() => void>();

function setSpeaking(next: boolean) {
  speaking = next;
  for (const listener of speakingListeners) listener();
}

const subscribeSpeaking = (listener: () => void) => {
  speakingListeners.add(listener);
  return () => void speakingListeners.delete(listener);
};

/** Voices arrive some time after the page opens in most browsers, and this says when. */
const subscribeVoices = (listener: () => void) => {
  speechSynthesis.addEventListener("voiceschanged", listener);
  return () => speechSynthesis.removeEventListener("voiceschanged", listener);
};
const noSubscription = () => () => undefined;

const supported = typeof window !== "undefined" && "speechSynthesis" in window;

/**
 * Reading text aloud with the device's own voices. `available` is false when the browser cannot speak or has no voice on
 * the device for the language, and then nothing should be offered. Reading only starts when `speak` is called, one
 * sentence at a time, and `stop` ends it. Nothing is sent over the network, because only voices on the device are used.
 */
export function useSpeech(language: string) {
  const voiceCount = useSyncExternalStore(
    supported ? subscribeVoices : noSubscription,
    () => (supported ? speechSynthesis.getVoices().length : 0),
    () => 0,
  );
  const isSpeaking = useSyncExternalStore(
    subscribeSpeaking,
    () => speaking,
    () => false,
  );
  const voice = voiceCount > 0 ? pickVoice(speechSynthesis.getVoices(), language) : null;

  // A page that is left stops talking.
  useEffect(
    () => () => {
      if (supported && speaking) {
        speechSynthesis.cancel();
        setSpeaking(false);
      }
    },
    [],
  );

  const stop = () => {
    if (!supported) return;
    speechSynthesis.cancel();
    setSpeaking(false);
  };

  const speak = (text: string) => {
    if (!supported || !voice) return;
    speechSynthesis.cancel();
    const sentences = splitSentences(text);
    if (sentences.length === 0) return;
    setSpeaking(true);
    sentences.forEach((sentence, index) => {
      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      if (index === sentences.length - 1) {
        utterance.addEventListener("end", () => setSpeaking(false));
      }
      utterance.addEventListener("error", () => setSpeaking(false));
      speechSynthesis.speak(utterance);
    });
  };

  return { available: voice !== null, speaking: isSpeaking, speak, stop };
}
