import { cn } from "@/lib/utils";
import React, { ReactNode, useLayoutEffect, useRef, useState } from "react";

interface BidirectionalInfiniteScrollProps {
    children: ReactNode;
    loadMoreTop: () => Promise<void>;
    loadMoreBottom: () => Promise<void>;
    hasMoreTop: boolean;
    hasMoreBottom: boolean;
    isInitialLoad: boolean;
    emptyStateMessage: string;
    loadingComponent?: ReactNode;
    containerClassName?: string;
    contentClassName?: string;
    initialPosition?: "top" | "bottom";
}

export const BidirectionalInfiniteScroll: React.FC<BidirectionalInfiniteScrollProps> = ({
    children,
    loadMoreTop,
    loadMoreBottom,
    hasMoreTop,
    hasMoreBottom,
    isInitialLoad,
    emptyStateMessage,
    loadingComponent = <div>Loading...</div>,
    containerClassName,
    contentClassName,
    initialPosition = "bottom",
}) => {
    const [isLoadingTop, setIsLoadingTop] = useState(false);
    const [isLoadingBottom, setIsLoadingBottom] = useState(false);

    const viewportRef = useRef<HTMLDivElement>(null);
    const scrollState = useRef({
        prevScrollHeight: 0,
        shouldPreserveScroll: false,
    }).current;
    const prevChildrenCountRef = useRef(React.Children.count(children));

    useLayoutEffect(() => {
        const viewport = viewportRef.current;
        if (viewport && scrollState.shouldPreserveScroll) {
            const newScrollHeight = viewport.scrollHeight;
            viewport.scrollTop += newScrollHeight - scrollState.prevScrollHeight;
            scrollState.shouldPreserveScroll = false; // Resetuj flagę po użyciu
        }
    }, [children, scrollState]); // Zależy tylko od zmiany `children`

    useLayoutEffect(() => {
        const viewport = viewportRef.current;
        const newChildrenCount = React.Children.count(children);
        const prevChildrenCount = prevChildrenCountRef.current;

        // Warunek: Przewiń na dół przy pierwszym załadowaniu danych.
        if (viewport && !isInitialLoad && prevChildrenCount === 0 && newChildrenCount > 0) {
            if (initialPosition === "bottom") {
                viewport.scrollTop = viewport.scrollHeight;
            }
        }
        // Warunek: Przewiń na dół, jeśli dodano nowe elementy i użytkownik był blisko dołu.
        else if (viewport && newChildrenCount > prevChildrenCount) {
            const isNearBottom = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 150;
            if (isNearBottom) {
                requestAnimationFrame(() => {
                    viewport.scroll({
                        top: viewport.scrollHeight,
                        behavior: "smooth",
                    });
                });
            }
        }

        prevChildrenCountRef.current = newChildrenCount;
    }, [children, isInitialLoad, initialPosition]);

    const handleScroll = async () => {
        const viewport = viewportRef.current;
        if (!viewport || isLoadingTop || isLoadingBottom) return;

        const { scrollTop, scrollHeight, clientHeight } = viewport;
        const scrollThreshold = 150;

        if (scrollTop <= scrollThreshold && hasMoreTop) {
            setIsLoadingTop(true);
            try {
                scrollState.prevScrollHeight = scrollHeight;
                scrollState.shouldPreserveScroll = true;
                await loadMoreTop();
            } finally {
                setIsLoadingTop(false);
            }
        }

        if (scrollTop + clientHeight >= scrollHeight - scrollThreshold && hasMoreBottom) {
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
            ref={viewportRef}
            className={cn("p-3 overflow-y-auto size-full scrollbar-primary", containerClassName)}
            onScroll={handleScroll}
            data-conversation-scroll
        >
            <div
                className={cn(
                    "flex flex-col min-h-full gap-4",
                    initialPosition === "bottom" && "justify-end",
                    contentClassName,
                )}
            >
                {isLoadingTop && <div className="flex items-center justify-center py-4">{loadingComponent}</div>}
                {!hasMoreTop && (
                    <div className="flex items-center justify-center py-4 text-sm text-muted-foreground">
                        This is where your conversation began
                    </div>
                )}

                {children}

                {isLoadingBottom && <div className="flex items-center justify-center py-4">{loadingComponent}</div>}
            </div>
        </div>
    );
};
