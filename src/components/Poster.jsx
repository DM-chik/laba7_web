import { useEffect, useState } from "react";

/**
 * Постер фильма с заглушкой:
 * — OMDb отдаёт "N/A", если постера нет;
 * — onError подменяет битую картинку на локальный SVG.
 */
function Poster({ src, alt, className = "" }) {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [src]);

    const showImage = src && src !== "N/A" && !failed;

    return (
        <img
            src={showImage ? src : "/no-poster.svg"}
            alt={showImage ? alt : `Постер «${alt}» отсутствует`}
            className={className}
            loading="lazy"
            onError={() => setFailed(true)}
        />
    );
}

export default Poster;
