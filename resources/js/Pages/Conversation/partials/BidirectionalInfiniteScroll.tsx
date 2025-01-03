import { useChat } from "@/Context/ChatContext";
import { useEffect, useRef, useState } from "react";
import Spinner from "../../../Components/Spinner";
import WhenVisible from "../../../Components/WhenVisible";
import Message from "./Message";

export default function BidirectionalInfiniteScroll() {
    const {
        messages: {
            data: messages,
            loadOlder,
            loadNewer,
            isLoading,
            reachedNewest,
            reachedOldest,
            direction,
            isInitialLoading,
            search: { term },
        },
    } = useChat();

    const [hasScrollableContent, setHasScrollableContent] = useState(true);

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

        const childrenHeight = Array.from(content.children).reduce((total, child) => total + child.clientHeight, 0);
        const hasEnoughContent = childrenHeight > viewport.clientHeight;
        setHasScrollableContent(hasEnoughContent);

        if (messages.length > 0) {
            boundaryIdsRef.current = {
                oldestId: messages[0]?.id,
                newestId: messages[messages.length - 1]?.id,
            };
        } else {
            boundaryIdsRef.current = {
                oldestId: null,
                newestId: null,
            };
        }
    }, [messages]);

    if (isInitialLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Spinner />
            </div>
        );
    }

    if (!isInitialLoading && messages.length === 0 && !term) {
        return (
            <div className="flex items-center justify-center h-full">
                <p className="text-muted-foreground">No messages yet</p>
            </div>
        );
    }

    if (!isInitialLoading && messages.length === 0 && term) {
        return (
            <div className="flex items-center justify-center h-full">
                <p className="text-muted-foreground">No messages found</p>
            </div>
        );
    }

    return (
        <div ref={scrollViewportRef} className="p-3 overflow-y-auto size-full scrollbar-primary">
            <div ref={contentRef} className="flex flex-col justify-end min-h-full gap-4">
                <WhenVisible
                    onVisible={loadOlder}
                    className="h-12"
                    hidden={isLoading || reachedOldest || !hasScrollableContent}
                />
                {reachedOldest && (
                    <div className="flex items-center justify-center h-12">
                        <p className="text-muted-foreground">No more messages</p>
                    </div>
                )}

                {isLoading && <Spinner />}
                {messages.map((item) => (
                    <div key={item.id} id={`item-${item.id}`}>
                        <Message message={item} />
                    </div>
                ))}
                {isLoading && <Spinner />}
                <WhenVisible
                    onVisible={loadNewer}
                    className="h-12"
                    hidden={isLoading || reachedNewest || !hasScrollableContent}
                />
            </div>
        </div>
    );
}
