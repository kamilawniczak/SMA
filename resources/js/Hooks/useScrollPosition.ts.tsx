import { useRef, useState } from "react";

interface ScrollPosition {
    isNearTop: boolean;
    isNearBottom: boolean;
}

export function useScrollPosition(threshold = 100) {
    const [scrollData, setScrollData] = useState<ScrollPosition>({
        isNearTop: false,
        isNearBottom: false,
    });

    const scrollRef = useRef<HTMLDivElement>(null);

    const checkScrollPosition = () => {
        const element = scrollRef.current;
        if (!element) return;

        const { scrollTop, scrollHeight, clientHeight } = element;

        const isNearTopNew = scrollTop < threshold;
        const isNearBottomNew = scrollHeight - (scrollTop + clientHeight) < threshold;

        const { isNearTop, isNearBottom } = scrollData;

        if (isNearTop !== isNearTopNew || isNearBottom !== isNearBottomNew) {
            setScrollData({
                isNearTop: isNearTopNew,
                isNearBottom: isNearBottomNew,
            });
        }
    };

    return { scrollRef, scrollData, checkScrollPosition };
}
