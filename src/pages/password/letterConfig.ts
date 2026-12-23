import photoOne from "../../assets/couple-photo/photo-1.jpg";
import photoTwo from "../../assets/couple-photo/photo-2.jpg";
import photoThree from "../../assets/couple-photo/photo-3.jpg";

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
    paragraphs: [
        "Loveyy,",
        "You make every day feel like Christmas.",
        "I love you. ♡",
    ],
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
