import { useLayoutEffect, useRef, useState } from "react";
import catHug from "../../assets/cats/cat-hug.png";
import { HugPhotos } from "./HugPhotos";
import { letterConfig } from "./letterConfig";

export function HugEnding({ isVisible }: { isVisible: boolean }) {
    const closingHeading = useRef<HTMLHeadingElement>(null);
    const [hasRevealedClosingMessage, setHasRevealedClosingMessage] = useState(false);

    useLayoutEffect(() => {
        if (!isVisible) return;
        window.scrollTo(0, 0);
        closingHeading.current?.focus({ preventScroll: true });
    }, [isVisible]);

    return (
        <section className="hug-ending" hidden={!isVisible}>
            <span className="hug-ending__sprig" aria-hidden="true" />
            <span className="hug-ending__sprig hug-ending__sprig--top-right" aria-hidden="true" />
            <span className="hug-ending__sprig hug-ending__sprig--bottom-left" aria-hidden="true" />
            <span className="hug-ending__sprig hug-ending__sprig--bottom-right" aria-hidden="true" />
            <p className="hug-ending__speech font-display">{letterConfig.hugMessage}</p>
            <div className="hug-ending__illustration">
                <img className="hug-ending__cat" src={catHug} alt={letterConfig.hugImageAlt} width={1254} height={1254} />
                <span className="hug-ending__heart" aria-hidden="true">♡</span>
                <span className="hug-ending__heart" aria-hidden="true">♡</span>
                <span className="hug-ending__heart" aria-hidden="true">♡</span>
            </div>
            <h1
                ref={closingHeading}
                id="hug-closing-message"
                className="hug-ending__message font-display"
                tabIndex={-1}
                onAnimationEnd={(event) => {
                    if (event.animationName === "hug-appear") setHasRevealedClosingMessage(true);
                }}
            >
                {letterConfig.closingMessage}
            </h1>
            <HugPhotos canReveal={hasRevealedClosingMessage} />
        </section>
    );
}
