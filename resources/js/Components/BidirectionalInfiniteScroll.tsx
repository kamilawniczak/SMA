import { cn } from "@/lib/utils";
import React, { useEffect, useRef, useState } from "react";

interface BidirectionalInfiniteScrollProps {
    emptyStateMessage: string;
    isInitialLoad: boolean;
    children: React.ReactNode;
    loadMoreTop: () => Promise<void>;
    loadMoreBottom: () => Promise<void>;
    hasMoreTop: boolean;
    hasMoreBottom: boolean;
    loadingComponent?: React.ReactNode;
    containerClassName?: string;
    contentClassName?: string;
    thresholdTop?: number;
    thresholdBottom?: number;
    initialPosition?: "top" | "bottom";
}

const calculateDynamicThreshold = (contentHeight: number) => {
    const baseThreshold = 50;
    const maxThreshold = 500;

    const dynamicComponent = Math.min(maxThreshold, contentHeight * 0.04);

    return Math.max(baseThreshold, dynamicComponent);
};

export const BidirectionalInfiniteScroll: React.FC<BidirectionalInfiniteScrollProps> = ({
    children,
    loadMoreTop,
    loadMoreBottom,
    hasMoreTop,
    hasMoreBottom,
    loadingComponent = <div>Loading...</div>,
    containerClassName,
    contentClassName,
    initialPosition = "bottom",
    emptyStateMessage,
    isInitialLoad,
}) => {
    const [isLoadingTop, setIsLoadingTop] = useState(false);
    const [isLoadingBottom, setIsLoadingBottom] = useState(false);
    const scrollViewportRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const prevCountRef = useRef<number>(React.Children.count(children));

    useEffect(() => {
        const viewport = scrollViewportRef.current;
        if (viewport && isInitialLoad) {
            if (initialPosition === "top") {
                viewport.scrollTop = 0;
            } else {
                viewport.scrollTop = viewport.scrollHeight;
            }
        }
    }, [initialPosition, children, isInitialLoad]);

    useEffect(() => {
        const viewport = scrollViewportRef.current;
        if (!viewport || initialPosition !== "bottom") return;

        const prevCount = prevCountRef.current;
        const currentCount = React.Children.count(children);

        const appended = currentCount > prevCount;

        const distanceFromBottom = viewport.scrollHeight - (viewport.scrollTop + viewport.clientHeight);
        if (distanceFromBottom < 200 && appended) {
            console.log({ distanceFromBottom });
            requestAnimationFrame(() => {
                contentRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
            });
        }

        prevCountRef.current = currentCount;
    }, [children, initialPosition]);

    const handleScroll = async () => {
        const viewport = scrollViewportRef.current;
        const content = contentRef.current;
        if (!viewport || !content) return;

        const { scrollTop, scrollHeight, clientHeight } = viewport;
        const contentHeight = content.getBoundingClientRect().height;

        const dynamicThresholdTop = calculateDynamicThreshold(contentHeight);
        const dynamicThresholdBottom = calculateDynamicThreshold(contentHeight);

        if (scrollTop <= dynamicThresholdTop && hasMoreTop && !isLoadingTop) {
            setIsLoadingTop(true);
            try {
                await loadMoreTop();
            } finally {
                setIsLoadingTop(false);
            }
        }

        if (scrollTop + clientHeight >= scrollHeight - dynamicThresholdBottom && hasMoreBottom && !isLoadingBottom) {
            setIsLoadingBottom(true);
            try {
                await loadMoreBottom();
            } finally {
                setIsLoadingBottom(false);
            }
        }
    };

    if (isInitialLoad) {
        return <div className="flex items-center justify-center h-full">{loadingComponent}</div>;
    }

    if (React.Children.count(children) === 0) {
        return <div className="flex items-center justify-center h-full">{emptyStateMessage}</div>;
    }

    return (
        <div
            ref={scrollViewportRef}
            className={cn("p-3 overflow-y-auto size-full scrollbar-primary", containerClassName)}
            onScroll={handleScroll}
            data-conversation-scroll
        >
            <div
                ref={contentRef}
                className={cn(
                    "flex flex-col  min-h-full gap-4",
                    initialPosition === "bottom" && "justify-end",
                    contentClassName,
                )}
            >
                {isLoadingTop && <div className="flex items-center justify-center py-4">{loadingComponent}</div>}
                {hasMoreTop || (
                    <div className="flex items-center justify-center py-4 text-sm text-muted-foreground">
                        "This is where your conversation began"
                    </div>
                )}

                {children}

                {isLoadingBottom && <div className="flex items-center justify-center py-4">{loadingComponent}</div>}
            </div>
        </div>
    );
};
