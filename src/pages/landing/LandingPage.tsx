import { useRef, type CSSProperties } from "react";
import fallbackCat from "../../assets/cats/cat-gift.png";
import { deliveryConfig } from "./deliveryConfig";
import { deliveryAtlases, useCatDelivery } from "./useCatDelivery";
import "./LandingPage.css";

export function LandingPage({ onReceive }: { onReceive: () => void }) {
  const { mover, pose } = useCatDelivery();
  const scene = useRef<HTMLDivElement>(null);
  const hasReceived = useRef(false);
  const isReady = pose.phase === "ready" || pose.phase === "fallback";

  async function receiveGift() {
    if (!isReady || hasReceived.current) return;
    hasReceived.current = true;

    if (
      scene.current &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      await scene.current.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: deliveryConfig.pageTransitionMs,
        easing: "ease-in",
        fill: "forwards",
      }).finished;
    }

    onReceive();
  }

  return (
    <main className="delivery" aria-label="Christmas cat delivery">
      <div
        ref={scene}
        className="delivery__scene"
        data-phase={pose.phase}
        style={
          {
            "--delivery-message-fade": `${deliveryConfig.messageFadeMs}ms`,
          } as CSSProperties
        }
      >
        <div className="delivery__speech-slot" role="status">
          {isReady && (
            <p className="delivery__speech">{deliveryConfig.speech}</p>
          )}
        </div>
        <div ref={mover} className="delivery__mover">
          <button
            type="button"
            className="delivery__cat"
            aria-label="Receive your gift"
            aria-describedby={isReady ? "delivery-instruction" : undefined}
            disabled={!isReady}
            onClick={() => void receiveGift()}
          >
            {"frame" in pose && (
              <span
                aria-hidden="true"
                className="delivery__sprite"
                style={{
                  backgroundImage: `url("${pose.phase === "walk" ? deliveryAtlases.walk : deliveryAtlases.reveal}")`,
                  backgroundPosition: `${((pose.frame % 4) * 100) / 3}% ${Math.floor(pose.frame / 4) * 100}%`,
                }}
              />
            )}
            {pose.phase === "fallback" && (
              <img className="delivery__fallback" src={fallbackCat} alt="" />
            )}
          </button>
        </div>
        <div className="delivery__instruction-slot">
          {isReady && (
            <p id="delivery-instruction" className="delivery__instruction">
              {deliveryConfig.instruction}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
