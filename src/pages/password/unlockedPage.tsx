import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import catHappy from "../../assets/cat-happy.png";
import catHug from "../../assets/cat-hug.png";
import giftBoxOpen from "../../assets/gift-box-open.png";
import { HugPhotos } from "./hugPhotos";
import { letterConfig } from "./letterConfig";
import "./unlockedPage.css";
import "./hugEnding.css";

const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter() : null;
let letterLength = 0;
const paragraphs = letterConfig.paragraphs.map((text) => {
    const characters = segmenter
        ? Array.from(segmenter.segment(text), ({ segment }) => segment)
        : Array.from(text);
    const start = letterLength;
    letterLength += characters.length;
    return { text, characters, start };
});

const flapStartMs = letterConfig.liftMs - letterConfig.flapOverlapMs;
const slideStartMs = flapStartMs + letterConfig.flapMs;
const unfoldStartMs = slideStartMs + letterConfig.slideMs;
const timing = {
    "--celebration-ms": `${letterConfig.celebrationMs}ms`,
    "--lift-ms": `${letterConfig.liftMs}ms`,
    "--flap-start-ms": `${flapStartMs}ms`,
    "--flap-ms": `${letterConfig.flapMs}ms`,
    "--slide-start-ms": `${slideStartMs}ms`,
    "--slide-ms": `${letterConfig.slideMs}ms`,
    "--unfold-start-ms": `${unfoldStartMs}ms`,
    "--unfold-ms": `${letterConfig.unfoldMs}ms`,
    "--closing-fold-ms": `${letterConfig.closingFoldMs}ms`,
    "--hug-animation-ms": `${letterConfig.hugAnimationMs}ms`,
} as CSSProperties;

function PaperFolds() {
    return (
        <>
            <div className="unlocked__panel unlocked__panel--top" />
            <div className="unlocked__hinge unlocked__hinge--middle">
                <div className="unlocked__panel" />
                <div className="unlocked__hinge unlocked__hinge--bottom">
                    <div className="unlocked__panel unlocked__panel--bottom" />
                </div>
            </div>
        </>
    );
}

export function UnlockedPage() {
    const page = useRef<HTMLElement>(null);
    const heading = useRef<HTMLHeadingElement>(null);
    const stage = useRef<HTMLDivElement>(null);
    const letter = useRef<HTMLElement>(null);
    const letterText = useRef<HTMLDivElement>(null);
    const closingHeading = useRef<HTMLHeadingElement>(null);
    const [hasStarted, setHasStarted] = useState(false);
    const [isFullPageLetter, setIsFullPageLetter] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [typedCharacters, setTypedCharacters] = useState(0);
    const [ending, setEnding] = useState<"reading" | "folding" | "hug">("reading");
    const [hasRevealedClosingMessage, setHasRevealedClosingMessage] = useState(false);
    const isLetterComplete = isOpen && typedCharacters === letterLength;

    useEffect(() => {
        heading.current?.focus({ preventScroll: true });
    }, []);

    useEffect(() => {
        if (!isOpen) return;

        letter.current?.focus({ preventScroll: true });
        const startedAt = performance.now();
        let frame: number;

        function typeLetter(now: number) {
            const count = letterConfig.typingMsPerCharacter > 0
                ? Math.min(letterLength, Math.floor((now - startedAt) / letterConfig.typingMsPerCharacter))
                : letterLength;
            setTypedCharacters(count);
            if (count < letterLength) frame = window.requestAnimationFrame(typeLetter);
        }

        frame = window.requestAnimationFrame(typeLetter);
        return () => window.cancelAnimationFrame(frame);
    }, [isOpen]);

    useLayoutEffect(() => {
        if (ending !== "hug") return;
        window.scrollTo(0, 0);
        closingHeading.current?.focus({ preventScroll: true });
    }, [ending]);

    function readLetter() {
        const container = page.current;
        const title = heading.current;
        const scene = stage.current;
        const paper = letter.current;
        const message = letterText.current;
        if (!container || !title || !scene || !paper || !message) return;

        const paperHeight = paper.getBoundingClientRect().height;
        const paperStyle = getComputedStyle(paper);
        // Use the message's natural height for the decision, even when short stationery has a minimum height.
        const messageHeight = message.getBoundingClientRect().height
            + parseFloat(paperStyle.paddingBlockStart) + parseFloat(paperStyle.paddingBlockEnd)
            + parseFloat(paperStyle.borderBlockStartWidth) + parseFloat(paperStyle.borderBlockEndWidth);
        const pageStyle = getComputedStyle(container);
        const topGutter = parseFloat(pageStyle.paddingBlockStart);
        const bottomGutter = parseFloat(pageStyle.getPropertyValue("--reading-bottom"));
        const titleTop = title.getBoundingClientRect().top - container.getBoundingClientRect().top;
        const stageTop = scene.getBoundingClientRect().top - container.getBoundingClientRect().top;
        const titleSpace = stageTop - titleTop;
        const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
        const paperSpace = viewportHeight - topGutter - bottomGutter - titleSpace;
        const needsFullPage = messageHeight > paperSpace;
        const readingTop = needsFullPage
            ? topGutter
            : Math.max(topGutter, Math.min(titleTop, viewportHeight - bottomGutter - titleSpace - paperHeight));
        const paperTop = readingTop + (needsFullPage ? 0 : titleSpace);

        container.style.setProperty("--reading-top", `${readingTop}px`);
        container.style.setProperty("--title-shift", `${readingTop - titleTop}px`);
        scene.style.setProperty("--paper-shift", `${paperTop - stageTop}px`);
        scene.style.setProperty("--paper-height", `${paperHeight}px`);
        setIsFullPageLetter(needsFullPage);
        setHasStarted(true);
    }

    function showHug() {
        if (!isLetterComplete || ending !== "reading" || !page.current || !letter.current) return;

        const bounds = letter.current.getBoundingClientRect();
        const top = Math.max(0, bounds.top);
        const bottom = Math.min(window.innerHeight, bounds.bottom);
        // Fold the visible portion in place, including when the reader has scrolled through a long letter.
        page.current.style.setProperty("--closing-top", `${top}px`);
        page.current.style.setProperty("--closing-center", `${bounds.left + bounds.width / 2}px`);
        page.current.style.setProperty("--closing-width", `${bounds.width}px`);
        page.current.style.setProperty("--closing-panel-height", `${Math.max(1, bottom - top) / 3}px`);
        setEnding("folding");
    }

    return (
        <main
            ref={page}
            className="unlocked"
            aria-labelledby={ending === "hug" ? "hug-closing-message" : "unlocked-title"}
            data-open={isOpen}
            data-full-page={isFullPageLetter}
            data-ending={ending}
            style={timing}
        >
            <div className="unlocked__content" data-started={hasStarted} hidden={ending === "hug"}>
                <h1 ref={heading} id="unlocked-title" className="unlocked__title font-display" tabIndex={-1} hidden={isOpen && isFullPageLetter}>
                    {letterConfig.greeting}
                </h1>

                <div ref={stage} className="unlocked__stage">
                    {!isOpen && (
                        <div className="unlocked__scene" aria-hidden="true">
                            <img className="unlocked__cat" src={catHappy} alt="" width={1254} height={1254} />
                            <img className="unlocked__box" src={giftBoxOpen} alt="" width={1312} height={1199} />
                            <div className="unlocked__flight">
                                <div className="unlocked__envelope">
                                    <div className="unlocked__envelope-back" />
                                    <div className="unlocked__flap-hinge">
                                        <div className="unlocked__flap unlocked__flap-art unlocked__envelope-art" />
                                        <div className="unlocked__flap unlocked__flap-lining" />
                                    </div>
                                    <div className="unlocked__folded-paper" onAnimationEnd={(event) => {
                                        if (event.target === event.currentTarget && event.animationName === "unlocked-open-sheet") {
                                            setIsOpen(true);
                                        }
                                    }}>
                                        <PaperFolds />
                                    </div>
                                    <div className="unlocked__pocket unlocked__envelope-art">
                                        <div className="unlocked__pocket-art unlocked__envelope-art" />
                                    </div>
                                </div>
                            </div>
                            <img className="unlocked__box unlocked__box-rim" src={giftBoxOpen} alt="" width={1312} height={1199} />
                        </div>
                    )}

                    <div className="unlocked__reading">
                        <article ref={letter} className="unlocked__paper" aria-label="Christmas letter" aria-hidden={!isOpen} tabIndex={-1}>
                            <div className="sr-only">
                                {paragraphs.map(({ text }, index) => <p key={index}>{text}</p>)}
                            </div>
                            <div ref={letterText} className="unlocked__letter-text" aria-hidden="true">
                                {paragraphs.map(({ characters, start }, index) => {
                                    const count = Math.max(0, typedCharacters - start);
                                    return (
                                        <p key={index}>
                                            {characters.slice(0, count).join("")}
                                            <span className="unlocked__untyped">{characters.slice(count).join("")}</span>
                                        </p>
                                    );
                                })}
                            </div>
                        </article>
                        {isOpen && (
                            <button
                                type="button"
                                className="hug-ending__button unlocked__button"
                                data-ready={isLetterComplete}
                                disabled={!isLetterComplete || ending !== "reading"}
                                onClick={showHug}
                            >
                                {letterConfig.endingButtonText}
                            </button>
                        )}
                    </div>
                </div>

                {!isOpen && (
                    <button type="button" className="unlocked__button" disabled={hasStarted} onClick={readLetter}>
                        {letterConfig.buttonText}
                    </button>
                )}
            </div>

            {ending === "folding" && (
                <div className="hug-ending__transition" aria-hidden="true">
                    <div className="hug-ending__folded-paper" onAnimationEnd={(event) => {
                        if (event.target === event.currentTarget && event.animationName === "hug-fold-letter") {
                            setEnding("hug");
                        }
                    }}>
                        <PaperFolds />
                    </div>
                </div>
            )}

            {hasStarted && (
                <section className="hug-ending" hidden={ending !== "hug"}>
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
            )}
        </main>
    );
}
