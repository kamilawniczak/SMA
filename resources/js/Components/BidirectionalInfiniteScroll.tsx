import { cn } from "@/lib/utils";
import React, { ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import Spinner from "./Spinner";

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
    loadingComponent = <Spinner />,
    containerClassName,
    contentClassName,
    initialPosition = "bottom",
}) => {
    const [isLoadingTop, setIsLoadingTop] = useState(false);
    const [isLoadingBottom, setIsLoadingBottom] = useState(false);

    const viewportRef = useRef<HTMLDivElement>(null);
    const topTriggerRef = useRef<HTMLDivElement>(null);
    const bottomTriggerRef = useRef<HTMLDivElement>(null);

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
            scrollState.shouldPreserveScroll = false;
        }
    }, [children, scrollState]);

    useLayoutEffect(() => {
        const viewport = viewportRef.current;
        const newChildrenCount = React.Children.count(children);
        const prevChildrenCount = prevChildrenCountRef.current;

        if (viewport && !isInitialLoad && prevChildrenCount === 0 && newChildrenCount > 0) {
            if (initialPosition === "bottom") {
                viewport.scrollTop = viewport.scrollHeight;
            }
        } else if (viewport && newChildrenCount > prevChildrenCount) {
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

    useEffect(() => {
        const viewport = viewportRef.current;
        if (!viewport) return;

        const handleLoadTop = async () => {
            if (isLoadingTop || !hasMoreTop) return;
            setIsLoadingTop(true);
            try {
                scrollState.prevScrollHeight = viewport.scrollHeight;
                scrollState.shouldPreserveScroll = true;
                await loadMoreTop();
            } finally {
                setIsLoadingTop(false);
            }
        };

        const handleLoadBottom = async () => {
            if (isLoadingBottom || !hasMoreBottom) return;
            setIsLoadingBottom(true);
            try {
                await loadMoreBottom();
            } finally {
                setIsLoadingBottom(false);
            }
        };

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        if (entry.target === topTriggerRef.current) {
                            handleLoadTop();
                        } else if (entry.target === bottomTriggerRef.current) {
                            handleLoadBottom();
                        }
                    }
                });
            },
            { root: viewportRef.current, threshold: 1.0 },
        );

        const topEl = topTriggerRef.current;
        const bottomEl = bottomTriggerRef.current;

        if (topEl) observer.observe(topEl);
        if (bottomEl) observer.observe(bottomEl);

        return () => {
            if (topEl) observer.unobserve(topEl);
            if (bottomEl) observer.unobserve(bottomEl);
        };
    }, [hasMoreTop, hasMoreBottom, isLoadingTop, isLoadingBottom, loadMoreTop, loadMoreBottom, scrollState]);

    if (isInitialLoad) {
        return <div className="flex items-center justify-center h-full">{loadingComponent}</div>;
    }

    if (React.Children.count(children) === 0) {
        return <div className="flex items-center justify-center h-full">{emptyStateMessage}</div>;
    }

    return (
        <div
            ref={viewportRef}
            className={cn("p-3 overflow-y-auto w-full h-full min-h-0 scrollbar-primary ", containerClassName)}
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
                <div ref={topTriggerRef} />
                {!hasMoreTop && (
                    <div className="flex items-center justify-center py-4 text-sm text-muted-foreground">
                        This is where your conversation began
                    </div>
                )}

                {children}

                {isLoadingBottom && <div className="flex items-center justify-center py-4">{loadingComponent}</div>}
                <div ref={bottomTriggerRef} />
            </div>
        </div>
    );
};

export default BidirectionalInfiniteScroll;
