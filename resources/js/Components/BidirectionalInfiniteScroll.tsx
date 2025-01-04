import { cn } from "@/lib/utils";
import React, { useEffect, useRef, useState } from "react";

interface BidirectionalInfiniteScrollProps {
    items: any[];
    loadMoreTop: () => Promise<void>;
    loadMoreBottom: () => Promise<void>;
    hasMoreTop: boolean;
    hasMoreBottom: boolean;
    height?: string | number;
    loadingComponent?: React.ReactNode;
    className?: string;
    threshold?: number;
    initialPosition?: "top" | "bottom";
}

export const BidirectionalInfiniteScroll: React.FC<BidirectionalInfiniteScrollProps> = ({
    items,
    loadMoreTop,
    loadMoreBottom,
    hasMoreTop,
    hasMoreBottom,
    height = "400px",
    loadingComponent = <div>Loading...</div>,
    className = "",
    threshold = 200,
    initialPosition = "top",
}) => {
    const scrollRef = useRef<HTMLUListElement>(null);
    const [isLoadingTop, setIsLoadingTop] = useState(false);
    const [isLoadingBottom, setIsLoadingBottom] = useState(false);
    const previousItemsLength = useRef(items.length);
    const oldScrollHeight = useRef(0);
    const isLoadingFromTop = useRef(false);

    const handleScroll = async () => {
        if (!scrollRef.current) return;

        const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;

        // Top loading
        if (scrollTop <= threshold && !isLoadingTop && hasMoreTop) {
            setIsLoadingTop(true);
            oldScrollHeight.current = scrollHeight;
            isLoadingFromTop.current = true;
            await loadMoreTop();
            setIsLoadingTop(false);
        }

        // Bottom loading
        if (scrollHeight - scrollTop - clientHeight <= threshold && !isLoadingBottom && hasMoreBottom) {
            setIsLoadingBottom(true);
            isLoadingFromTop.current = false;
            await loadMoreBottom();
            setIsLoadingBottom(false);
        }
    };

    useEffect(() => {
        const container = scrollRef.current;
        if (!container) return;

        if (initialPosition === "bottom") {
            container.scrollTop = container.scrollHeight;
        } else {
            container.scrollTop = 0;
        }

        handleScroll();
    }, []);

    useEffect(() => {
        const container = scrollRef.current;
        if (!container) return;

        if (items.length > previousItemsLength.current) {
            if (isLoadingFromTop.current) {
                const newScrollHeight = container.scrollHeight;
                const heightDifference = newScrollHeight - oldScrollHeight.current;
                container.scrollTop += heightDifference;
            }
        }

        previousItemsLength.current = items.length;
        oldScrollHeight.current = container.scrollHeight;
    }, [items]);

    return (
        <ul
            ref={scrollRef}
            className={cn("overflow-auto", className)}
            style={{ height, position: "relative" }}
            onScroll={handleScroll}
        >
            {isLoadingTop && hasMoreTop && loadingComponent}
            {items.map((item, index) => (
                <li key={index}>{item}</li>
            ))}
            {isLoadingBottom && hasMoreBottom && loadingComponent}
        </ul>
    );
};
