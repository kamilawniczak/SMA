import { useRef, useState } from "react";

interface ScrollPosition {
    isNearTop: boolean;
    isNearBottom: boolean;
    scrollPosition: number;
}

export function useScrollPosition(threshold = 100) {
    const [scrollData, setScrollData] = useState<ScrollPosition>({
        isNearTop: false,
        isNearBottom: false,
        scrollPosition: 0,
    });

    const scrollRef = useRef<HTMLDivElement>(null);

    const checkScrollPosition = () => {
        const element = scrollRef.current;
        if (!element) return;

        const { scrollTop, scrollHeight, clientHeight } = element;

        setScrollData({
            isNearTop: scrollTop < threshold,
            isNearBottom: scrollHeight - (scrollTop + clientHeight) < threshold,
            scrollPosition: scrollTop,
        });
    };

    return { scrollRef, scrollData, checkScrollPosition };
}
