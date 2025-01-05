import { cn } from "@/lib/utils";
import React, { useEffect, useRef, useState } from "react";

interface BidirectionalInfiniteScrollProps {
    children: React.ReactNode;
    loadMoreTop: () => Promise<void>;
    loadMoreBottom: () => Promise<void>;
    hasMoreTop: boolean;
    hasMoreBottom: boolean;
    loadingComponent?: React.ReactNode;
    className?: string;
    thresholdTop?: number;
    thresholdBottom?: number;
    initialPosition?: "top" | "bottom";
}

export const BidirectionalInfiniteScroll: React.FC<BidirectionalInfiniteScrollProps> = ({
    loadMoreTop,
    loadMoreBottom,
    hasMoreTop,
    hasMoreBottom,
    loadingComponent = <div>Loading...</div>,
    className = "",
    thresholdTop = 100,
    thresholdBottom = 100,
    initialPosition = "top",
    children,
}) => {
    const scrollRef = useRef<HTMLUListElement>(null);
    const [isLoadingTop, setIsLoadingTop] = useState(false);
    const [isLoadingBottom, setIsLoadingBottom] = useState(false);

    const previousItemsLength = useRef(React.Children.count(children));
    const oldScrollHeight = useRef(0);
    const isLoadingFromTop = useRef(false);
    const lastScrollTop = useRef<number | null>(null);

    const handleScroll = async () => {
        if (!scrollRef.current) return;

        const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;

        // Top loading
        if (scrollTop <= thresholdTop && !isLoadingTop && hasMoreTop) {
            setIsLoadingTop(true);
            oldScrollHeight.current = scrollHeight;
            isLoadingFromTop.current = true;
            lastScrollTop.current = scrollTop;
            await loadMoreTop();
            setIsLoadingTop(false);
        }

        // Bottom loading
        if (scrollHeight - scrollTop - clientHeight <= thresholdBottom && !isLoadingBottom && hasMoreBottom) {
            setIsLoadingBottom(true);
            isLoadingFromTop.current = false;
            lastScrollTop.current = null;
            await loadMoreBottom();
            setIsLoadingBottom(false);
        }
    };

    useEffect(() => {
        const container = scrollRef.current;
        if (!container) return;

        container.scrollTop = initialPosition === "bottom" ? container.scrollHeight : 0;
    }, [children]);

    useEffect(() => {
        const container = scrollRef.current;
        if (!container) return;

        const currentItemsLength = React.Children.count(children);

        if (isLoadingFromTop.current && isLoadingTop) {
            const newScrollHeight = container.scrollHeight;
            const heightDifference = newScrollHeight - oldScrollHeight.current;

            if (lastScrollTop.current !== null) {
                container.scrollTop = lastScrollTop.current + heightDifference;
            }
        } else if (isLoadingFromTop.current && container.scrollTop === 0) {
            const heightDifference = container.scrollHeight - oldScrollHeight.current;
            container.scrollTop = heightDifference;
        }

        previousItemsLength.current = currentItemsLength;
        oldScrollHeight.current = container.scrollHeight;
    }, [children, isLoadingTop, isLoadingBottom]);

    return (
        <ul
            ref={scrollRef}
            className={cn("overflow-y-auto size-full scrollbar-primary px-3 space-y-4 ", className)}
            onScroll={handleScroll}
        >
            {isLoadingTop && hasMoreTop && <li>{loadingComponent}</li>}
            {children}
            {isLoadingBottom && hasMoreBottom && <li>{loadingComponent}</li>}
        </ul>
    );
};
