import { useEffect, useRef, useState } from "react";
import walkAtlas from "../assets/delivery/walk.png";
import revealAtlas from "../assets/delivery/reveal.png";
import { deliveryConfig } from "./deliveryConfig";

const walkFrameCount = 8;
const offeredFrame = 6;
const blinkFrame = 7;

type DeliveryPose =
  | { phase: "loading" }
  | { phase: "walk" | "reveal" | "ready"; frame: number }
  | { phase: "fallback" };

export const deliveryAtlases = { walk: walkAtlas, reveal: revealAtlas };

async function preload(source: string) {
  const image = new Image();
  image.src = source;
  return image.decode();
}

export function useCatDelivery() {
  const mover = useRef<HTMLDivElement>(null);
  const [pose, setPose] = useState<DeliveryPose>({ phase: "loading" });

  useEffect(() => {
    const character = mover.current;
    if (!character) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const { walkDurationMs, pauseDurationMs, frameDurationMs, blinkIntervalMs } = deliveryConfig;
    const revealStart = walkDurationMs + pauseDurationMs;
    const deliveryEnd = revealStart + offeredFrame * frameDurationMs;

    let disposed = false;
    let revealLoaded = false;
    let offered = false;
    let firstFrameTime: number | undefined;
    let animationFrame = 0;
    let blinkTimer = 0;
    let displayedPhase = "";
    let displayedFrame = -1;

    function show(phase: "walk" | "reveal" | "ready", frame: number) {
      if (phase === displayedPhase && frame === displayedFrame) return;
      displayedPhase = phase;
      displayedFrame = frame;
      setPose({ phase, frame });
    }

    function scheduleBlink() {
      if (motion.matches) return;
      blinkTimer = window.setTimeout(() => {
        show("ready", blinkFrame);
        blinkTimer = window.setTimeout(() => {
          show("ready", offeredFrame);
          scheduleBlink();
        }, frameDurationMs);
      }, blinkIntervalMs);
    }

    const offerGift = () => {
      offered = true;
      character.style.transform = "";
      show("ready", offeredFrame);
      scheduleBlink();
    };

    const play = (now: number) => {
      firstFrameTime ??= now;
      const elapsed = now - firstFrameTime;

      if (elapsed < walkDurationMs) {
        const remaining = 1 - elapsed / walkDurationMs;
        // The viewport and sprite each contribute half their width to the offscreen start.
        character.style.transform = `translateX(calc(-${50 * remaining}vw - ${50 * remaining}%))`;
        show("walk", Math.floor(elapsed / frameDurationMs) % walkFrameCount);
      } else if (elapsed < deliveryEnd) {
        character.style.transform = "";
        const revealFrame = Math.max(0, Math.floor((elapsed - revealStart) / frameDurationMs) + 1);
        show("reveal", revealFrame);
      } else {
        offerGift();
        return;
      }

      animationFrame = window.requestAnimationFrame(play);
    };

    function updateMotionPreference() {
      if (!revealLoaded) return;
      window.clearTimeout(blinkTimer);
      if (motion.matches) {
        window.cancelAnimationFrame(animationFrame);
        offerGift();
      } else if (offered) {
        scheduleBlink();
      }
    }

    motion.addEventListener("change", updateMotionPreference);
    void Promise.allSettled([preload(walkAtlas), preload(revealAtlas)]).then(([walk, reveal]) => {
      if (disposed) return;
      revealLoaded = reveal.status === "fulfilled";
      if (!revealLoaded) {
        setPose({ phase: "fallback" });
      } else if (motion.matches || walk.status === "rejected") {
        offerGift();
      } else {
        animationFrame = window.requestAnimationFrame(play);
      }
    });

    return () => {
      disposed = true;
      motion.removeEventListener("change", updateMotionPreference);
      window.cancelAnimationFrame(animationFrame);
      window.clearTimeout(blinkTimer);
    };
  }, []);

  return { mover, pose };
}
