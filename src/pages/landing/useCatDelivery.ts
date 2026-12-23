import { useEffect, useRef, useState } from "react";
import walkAtlas from "../../assets/delivery/walk.png";
import revealAtlas from "../../assets/delivery/reveal.png";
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

    const { walkDurationMs, stopDurationMs, frameDurationMs, blinkIntervalMs } = deliveryConfig;
    const stopDuration = Math.min(stopDurationMs, walkDurationMs);
    const travelTimeAtFullSpeed = walkDurationMs - stopDuration / 2;
    const walkCycles = Math.max(1, Math.round(walkDurationMs / (walkFrameCount * frameDurationMs)));
    // Finish one frame after the last full cycle, on the planted pose that leads into the turn.
    const walkSteps = walkCycles * walkFrameCount + 1;
    const deliveryEnd = walkDurationMs + offeredFrame * frameDurationMs;

    let disposed = false;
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
      blinkTimer = window.setTimeout(() => {
        show("ready", blinkFrame);
        blinkTimer = window.setTimeout(() => {
          show("ready", offeredFrame);
          scheduleBlink();
        }, frameDurationMs);
      }, blinkIntervalMs);
    }

    const offerGift = () => {
      character.style.transform = "";
      show("ready", offeredFrame);
      scheduleBlink();
    };

    const play = (now: number) => {
      firstFrameTime ??= now;
      const elapsed = now - firstFrameTime;

      if (elapsed < walkDurationMs) {
        const timeLeft = walkDurationMs - elapsed;
        // Slow to a stop over the final part of the walk while the paws keep moving.
        const remaining = timeLeft > stopDuration
          ? (timeLeft - stopDuration / 2) / travelTimeAtFullSpeed
          : timeLeft ** 2 / (2 * stopDuration * travelTimeAtFullSpeed);
        // The viewport and sprite each contribute half their width to the offscreen start.
        character.style.transform = `translateX(calc(-${50 * remaining}vw - ${50 * remaining}%))`;
        show("walk", Math.floor(elapsed / walkDurationMs * walkSteps) % walkFrameCount);
      } else if (elapsed < deliveryEnd) {
        character.style.transform = "";
        const revealFrame = Math.floor((elapsed - walkDurationMs) / frameDurationMs);
        show("reveal", revealFrame);
      } else {
        offerGift();
        return;
      }

      animationFrame = window.requestAnimationFrame(play);
    };

    void Promise.allSettled([preload(walkAtlas), preload(revealAtlas)]).then(([walk, reveal]) => {
      if (disposed) return;
      if (reveal.status === "rejected") {
        setPose({ phase: "fallback" });
      } else if (walk.status === "rejected") {
        offerGift();
      } else {
        animationFrame = window.requestAnimationFrame(play);
      }
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(animationFrame);
      window.clearTimeout(blinkTimer);
    };
  }, []);

  return { mover, pose };
}
