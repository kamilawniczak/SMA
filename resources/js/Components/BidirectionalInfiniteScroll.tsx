import { DirectionType } from "@/Context/ChatContext";
import { ReactNode, useEffect, useRef } from "react";
import Spinner from "./Spinner";
import WhenVisible from "./WhenVisible";

interface InfiniteScrollProps<T> {
    items: T[];
    renderItem: (item: T) => ReactNode;
    onLoadOlder: () => void;
    onLoadNewer: () => void;
    isLoadingOlder: boolean;
    isLoadingNewer: boolean;
    reachedOldest: boolean;
    reachedNewest: boolean;
    direction?: DirectionType;
    getItemId: (item: T) => number;
    initialScrollPosition?: "top" | "bottom";
}

export default function BidirectionalInfiniteScroll<T>({
    items,
    renderItem,
    onLoadOlder,
    onLoadNewer,
    isLoadingOlder,
    isLoadingNewer,
    reachedOldest,
    reachedNewest,
    direction,
    getItemId,
}: InfiniteScrollProps<T>) {
    const scrollViewportRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const boundaryIdsRef = useRef<{ oldestId: number | null; newestId: number | null }>({
        oldestId: null,
        newestId: null,
    });

    useEffect(() => {
        const viewport = scrollViewportRef.current;
        const content = contentRef.current;
        if (!viewport || !content) return;

        viewport.scrollTop = viewport.scrollHeight;

        const referenceId = direction === "older" ? boundaryIdsRef.current.oldestId : boundaryIdsRef.current.newestId;
        const referenceElement = document.querySelector(`#item-${referenceId}`);

        if (referenceElement) {
            const elementEdge =
                direction === "older"
                    ? referenceElement.getBoundingClientRect().top
                    : referenceElement.getBoundingClientRect().bottom;
            const viewportEdge =
                direction === "older" ? viewport.getBoundingClientRect().top : viewport.getBoundingClientRect().bottom;

            viewport.scrollTop += elementEdge - viewportEdge;
        }

        if (items.length > 0) {
            boundaryIdsRef.current = {
                oldestId: getItemId(items[0]),
                newestId: getItemId(items[items.length - 1]),
            };
        }
    }, [items]);

    return (
        <div ref={scrollViewportRef} className="p-3 overflow-y-auto size-full scrollbar-primary">
            <div ref={contentRef} className="flex flex-col justify-end min-h-full gap-4">
                <WhenVisible onVisible={onLoadOlder} className="h-12" hidden={isLoadingOlder || reachedOldest} />
                {isLoadingOlder && <Spinner />}
                {items.map((item) => (
                    <div key={getItemId(item)} id={`item-${getItemId(item)}`}>
                        {renderItem(item)}
                    </div>
                ))}
                {isLoadingNewer && <Spinner />}
                <WhenVisible onVisible={onLoadNewer} className="h-12" hidden={isLoadingNewer || reachedNewest} />
            </div>
        </div>
    );
}
