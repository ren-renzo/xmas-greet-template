import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Delete } from "lucide-react";
import catGiftImg from "../../assets/cats/cat-gift.png";
import { deliveryConfig } from "../landing/deliveryConfig";
import "./PasswordPage.css";

const SECRET_CODE = "0605"; // MMDD
const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

const TITLE = "Open your gift";
const HINT_MESSAGE = "Our special day (MMDD)";
const WRONG_MESSAGE = "Wrong code, try again.";

const pageStyle = { "--delivery-page-fade": `${deliveryConfig.pageTransitionMs}ms` } as CSSProperties;

export function PasswordPage({ onUnlock }: { onUnlock: () => void }) {
    const page = useRef<HTMLElement>(null);
    const [code, setCode] = useState("");

    const isComplete = code.length === SECRET_CODE.length;
    const isUnlocked = code === SECRET_CODE;
    const isWrong = isComplete && !isUnlocked;

    useEffect(() => {
        page.current?.focus();
    }, []);

    useEffect(() => {
        if (isUnlocked) onUnlock();
    }, [isUnlocked, onUnlock]);

    const addDigit = useCallback((digit: string) => {
        setCode((currentCode) => {
            if (currentCode === SECRET_CODE) return currentCode;
            return currentCode.length === SECRET_CODE.length ? digit : currentCode + digit;
        });
    }, []);

    const deleteDigit = useCallback(() => {
        setCode((currentCode) => currentCode.slice(0, -1));
    }, []);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;

            if (/^[0-9]$/.test(event.key)) {
                event.preventDefault();
                addDigit(event.key);
            } else if (event.key === "Backspace") {
                event.preventDefault();
                deleteDigit();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [addDigit, deleteDigit]);

    return (
        <main ref={page} className="delivery-password" tabIndex={-1} aria-label="Enter code" style={pageStyle}>
            <div className="password">
                <div className="password__content">
                    <header className="password__header">
                        <img className="password__cat" src={catGiftImg} alt="" width={1254} height={1254} />
                        <h1 className="password__title font-display">{TITLE}</h1>

                        <div className="password__slots" data-wrong={isWrong} aria-hidden="true">
                            {Array.from({ length: SECRET_CODE.length }, (_, index) => (
                                <span key={index} className="password__slot">
                                    {code[index] ? "•" : ""}
                                </span>
                            ))}
                        </div>

                        <p role="status" className="password__message" data-wrong={isWrong}>
                            <span className="sr-only">{code.length} of {SECRET_CODE.length} digits entered. </span>
                            {isWrong ? WRONG_MESSAGE : HINT_MESSAGE}
                        </p>
                    </header>

                    <div className="password__keypad" role="group" aria-label="Gift code keypad">
                        {DIGITS.map((digit) => (
                            <button key={digit} type="button" onClick={() => addDigit(digit)} className="password__key">
                                {digit}
                            </button>
                        ))}

                        <button type="button" onClick={() => setCode("")} className="password__key password__key--action">
                            Clear
                        </button>
                        <button type="button" onClick={() => addDigit("0")} className="password__key">
                            0
                        </button>
                        <button
                            type="button"
                            onClick={deleteDigit}
                            className="password__key password__key--action"
                            aria-label="Delete last digit"
                        >
                            <Delete size={20} aria-hidden="true" />
                        </button>
                    </div>
                </div>
            </div>
        </main>
    );
}
