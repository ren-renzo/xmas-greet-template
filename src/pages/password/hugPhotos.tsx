import { useState } from "react";
import { letterConfig } from "./letterConfig";

type PhotoStatus = "loading" | "ready" | "failed";

export function HugPhotos({ canReveal }: { canReveal: boolean }) {
    const photos = letterConfig.hugPhotos;
    const [statuses, setStatuses] = useState<PhotoStatus[]>(() => photos.map(() => "loading"));
    const isReady = canReveal && statuses.every((status) => status !== "loading");

    function setPhotoStatus(index: number, nextStatus: PhotoStatus) {
        setStatuses((current) => current.map((status, photoIndex) => photoIndex === index ? nextStatus : status));
    }

    async function preparePhoto(image: HTMLImageElement, index: number) {
        await image.decode().catch(() => undefined);
        setPhotoStatus(index, image.naturalWidth > 0 ? "ready" : "failed");
    }

    return (
        <ul
            className="hug-ending__photos"
            aria-label="Photos together"
            aria-hidden={!isReady}
            data-ready={isReady}
            hidden={statuses.every((status) => status === "failed")}
        >
            {photos.map(({ src, alt, width, height }, index) => (
                <li key={src} className="hug-ending__photo" hidden={statuses[index] === "failed"}>
                    <img
                        src={src}
                        alt={alt}
                        width={width}
                        height={height}
                        onLoad={(event) => void preparePhoto(event.currentTarget, index)}
                        onError={() => setPhotoStatus(index, "failed")}
                    />
                    <span className="hug-ending__photo-heart" aria-hidden="true">♡</span>
                </li>
            ))}
        </ul>
    );
}
