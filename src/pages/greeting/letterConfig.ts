import photoOne from "../../assets/photos/photo-1.jpg";
import photoTwo from "../../assets/photos/photo-2.jpg";
import photoThree from "../../assets/photos/photo-3.jpg";
import letterText from "./letter.txt?raw";

const paragraphs = letterText
    .replace(/\r\n?/g, "\n")
    .replace(/^(?:[ \t]*\n)+|(?:\n[ \t]*)+$/g, "")
    .split(/\n(?:[ \t]*\n)+/)
    .filter((paragraph) => paragraph.trim() !== "");

export const letterConfig = {
    greeting: "Merry Christmas, loveyy!",
    buttonText: "Read My Letter",
    endingButtonText: "One last thing... ♡",
    hugMessage: "Sending you the warmest Christmas hug!",
    closingMessage: "Merry Christmas, my love. ♡",
    hugImageAlt: "A Christmas cat hugging a heart",
    // Use each photo's original dimensions to reserve space before it loads.
    hugPhotos: [
        { src: photoOne, alt: "An embrace by the water", width: 450, height: 800 },
        { src: photoTwo, alt: "A couple smiling forehead to forehead", width: 426, height: 640 },
        { src: photoThree, alt: "A selfie together", width: 435, height: 800 },
    ],
    paragraphs,
    typingMsPerCharacter: 12,
    celebrationMs: 950,
    liftMs: 900,
    flapOverlapMs: 110,
    flapMs: 460,
    slideMs: 400,
    unfoldMs: 630,
    closingFoldMs: 800,
    hugAnimationMs: 1050,
};
