"use client";

import { useEffect, useRef } from "react";

export default function SoundEffects() {
  const contextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    let lastClick = -Infinity;
    let disposed = false;

    const playSoftClick = async () => {
      if (!window.AudioContext || performance.now() - lastClick < 85) return;
      lastClick = performance.now();
      try {
        const context = contextRef.current ?? new AudioContext();
        contextRef.current = context;
        if (context.state === "suspended") await context.resume();
        if (disposed || context.state !== "running") return;

        const start = context.currentTime;
        const tone = context.createOscillator();
        const envelope = context.createGain();
        tone.type = "sine";
        tone.frequency.setValueAtTime(460, start);
        tone.frequency.exponentialRampToValueAtTime(390, start + 0.12);
        // A rounded attack and gentle fade avoid the old sharp transient.
        envelope.gain.setValueAtTime(0, start);
        envelope.gain.linearRampToValueAtTime(0.025, start + 0.012);
        envelope.gain.exponentialRampToValueAtTime(0.0001, start + 0.12);
        envelope.gain.linearRampToValueAtTime(0, start + 0.14);
        tone.connect(envelope);
        envelope.connect(context.destination);
        tone.start(start);
        tone.stop(start + 0.15);
        tone.onended = () => {
          tone.disconnect();
          envelope.disconnect();
        };
      } catch {
        // Sound is optional when the browser blocks audio.
      }
    };

    const handleClickSound = () => { void playSoftClick(); };
    document.addEventListener("click", handleClickSound, true);

    return () => {
      document.removeEventListener("click", handleClickSound, true);
      disposed = true;
      if (contextRef.current) void contextRef.current.close().catch(() => {});
      contextRef.current = null;
    };
  }, []);

  return null;
}
