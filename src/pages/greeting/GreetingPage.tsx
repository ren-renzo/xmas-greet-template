import { useEffect, useRef, useState, type CSSProperties } from "react";
import { HugEnding } from "./HugEnding";
import { greetingArtwork } from "./greetingArtwork";
import { letterConfig } from "./letterConfig";
import "./GreetingPage.css";
import "./HugEnding.css";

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
const sceneStyle = {
    "--envelope-artwork": `url("${greetingArtwork.envelope}")`,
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

export function GreetingPage() {
    const page = useRef<HTMLElement>(null);
    const heading = useRef<HTMLHeadingElement>(null);
    const stage = useRef<HTMLDivElement>(null);
    const artwork = useRef<HTMLDivElement>(null);
    const letter = useRef<HTMLElement>(null);
    const letterText = useRef<HTMLDivElement>(null);
    const endingButton = useRef<HTMLButtonElement>(null);
    const [artworkStatus, setArtworkStatus] = useState<"loading" | "ready" | "unavailable">("loading");
    const [letterPhase, setLetterPhase] = useState<"gift" | "opening" | "open">("gift");
    const [isFullPageLetter, setIsFullPageLetter] = useState(false);
    const [typedCharacters, setTypedCharacters] = useState(0);
    const [ending, setEnding] = useState<"reading" | "folding" | "hug">("reading");
    const hasStarted = letterPhase !== "gift";
    const isOpen = letterPhase === "open";
    const isLetterComplete = isOpen && typedCharacters === letterLength;

    useEffect(() => {
        heading.current?.focus({ preventScroll: true });
    }, []);

    useEffect(() => {
        const scene = artwork.current;
        if (!scene) return;

        let cancelled = false;
        // Decode the rendered images and the source used by the envelope's CSS layers.
        const images = Array.from(scene.querySelectorAll("img"));
        void Promise.all(images.map(async (image) => image.decode())).then(
            () => { if (!cancelled) setArtworkStatus("ready"); },
            () => { if (!cancelled) setArtworkStatus("unavailable"); },
        );

        return () => { cancelled = true; };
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

    function readLetter() {
        const container = page.current;
        const title = heading.current;
        const scene = stage.current;
        const paper = letter.current;
        const message = letterText.current;
        const button = endingButton.current;
        if (!container || !title || !scene || !paper || !message || !button || artworkStatus === "loading") return;

        const paperHeight = paper.getBoundingClientRect().height;
        const paperStyle = getComputedStyle(paper);
        // Use the message's natural height for the decision, even when short stationery has a minimum height.
        const messageHeight = message.getBoundingClientRect().height
            + parseFloat(paperStyle.paddingBlockStart) + parseFloat(paperStyle.paddingBlockEnd)
            + parseFloat(paperStyle.borderBlockStartWidth) + parseFloat(paperStyle.borderBlockEndWidth);
        const pageStyle = getComputedStyle(container);
        const topGutter = parseFloat(pageStyle.paddingBlockStart);
        const bottomGutter = parseFloat(pageStyle.getPropertyValue("--reading-bottom"));
        const pageTop = container.getBoundingClientRect().top;
        const titleTop = title.getBoundingClientRect().top - pageTop;
        const stageTop = scene.getBoundingClientRect().top - pageTop;
        const titleSpace = stageTop - titleTop;
        const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
        const paperSpace = viewportHeight - topGutter - bottomGutter - titleSpace;
        const needsFullPage = messageHeight > paperSpace;
        const endingButtonSpace = button.getBoundingClientRect().height + parseFloat(getComputedStyle(button).marginBlockStart);
        const isDesktop = window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)").matches;
        const readingHeight = titleSpace + paperHeight + bottomGutter;
        const latestReadingTop = viewportHeight - readingHeight - (isDesktop ? endingButtonSpace : 0);
        const readingTop = needsFullPage
            ? topGutter
            : Math.max(topGutter, Math.min(titleTop, latestReadingTop));
        const paperTop = readingTop + (needsFullPage ? 0 : titleSpace);

        container.style.setProperty("--reading-top", `${readingTop}px`);
        container.style.setProperty("--desktop-reading-height", `${readingHeight + endingButtonSpace}px`);
        container.style.setProperty("--title-shift", `${readingTop - titleTop}px`);
        scene.style.setProperty("--paper-shift", `${paperTop - stageTop}px`);
        scene.style.setProperty("--paper-height", `${paperHeight}px`);
        setIsFullPageLetter(needsFullPage);
        setLetterPhase(artworkStatus === "ready" ? "opening" : "open");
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
            style={sceneStyle}
        >
            <div className="unlocked__content" data-started={hasStarted} hidden={ending === "hug"}>
                <h1 ref={heading} id="unlocked-title" className="unlocked__title font-display" tabIndex={-1} hidden={isOpen && isFullPageLetter}>
                    {letterConfig.greeting}
                </h1>

                <div ref={stage} className="unlocked__stage" aria-busy={artworkStatus === "loading"}>
                    {!isOpen && artworkStatus !== "unavailable" && (
                        <div ref={artwork} className="unlocked__scene" data-ready={artworkStatus === "ready"} aria-hidden="true">
                            <img src={greetingArtwork.envelope} alt="" hidden />
                            <img className="unlocked__cat" src={greetingArtwork.catHappy} alt="" width={1254} height={1254} />
                            <img className="unlocked__box" src={greetingArtwork.giftBox} alt="" width={1312} height={1199} />
                            <div className="unlocked__flight">
                                <div className="unlocked__envelope">
                                    <div className="unlocked__envelope-back" />
                                    <div className="unlocked__flap-hinge">
                                        <div className="unlocked__flap unlocked__flap-art unlocked__envelope-art" />
                                        <div className="unlocked__flap unlocked__flap-lining" />
                                    </div>
                                    <div className="unlocked__folded-paper" onAnimationEnd={(event) => {
                                        if (event.target === event.currentTarget && event.animationName === "unlocked-open-sheet") {
                                            setLetterPhase("open");
                                        }
                                    }}>
                                        <PaperFolds />
                                    </div>
                                    <div className="unlocked__pocket unlocked__envelope-art">
                                        <div className="unlocked__pocket-art unlocked__envelope-art" />
                                    </div>
                                </div>
                            </div>
                            <img className="unlocked__box unlocked__box-rim" src={greetingArtwork.giftBox} alt="" width={1312} height={1199} />
                        </div>
                    )}
                    {!isOpen && artworkStatus === "unavailable" && (
                        <p className="unlocked__scene-status" role="status">The gift illustration couldn’t load. Your letter is ready to read.</p>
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
                        <button
                            ref={endingButton}
                            type="button"
                            className="hug-ending__button unlocked__button"
                            data-ready={isLetterComplete}
                            disabled={!isLetterComplete || ending !== "reading"}
                            onClick={showHug}
                        >
                            {letterConfig.endingButtonText}
                        </button>
                    </div>
                </div>

                {!isOpen && (
                    <button type="button" className="unlocked__button" disabled={hasStarted || artworkStatus === "loading"} onClick={readLetter}>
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

            {hasStarted && <HugEnding isVisible={ending === "hug"} />}
        </main>
    );
}
