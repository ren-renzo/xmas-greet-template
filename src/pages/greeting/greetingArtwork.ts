import { preload } from "react-dom";
import catHappy from "../../assets/cats/cat-happy.png";
import envelope from "../../assets/envelope.png";
import giftBox from "../../assets/gift-box-open.png";

export const greetingArtwork = { catHappy, giftBox, envelope };

export function preloadGreetingArtwork() {
    for (const source of Object.values(greetingArtwork)) {
        preload(source, { as: "image" });
    }
}
