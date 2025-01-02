import WhenVisible from "@/Components/WhenVisible";
import { useChat } from "@/Context/ChatContext";
import { usePaginatedData } from "@/Hooks/usePaginatedData_v2";
import { Message as MessageType } from "@/types/model";
import { useEffect, useRef } from "react";
import Message from "./Message";

export default function ChatArea() {
    const { currentConversationId } = useChat();

    const scrollViewportRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const isInitialLoad = useRef(true);
    const boundaryIdsRef = useRef<{ oldestId: number | null; newestId: number | null }>({
        oldestId: null,
        newestId: null,
    });

    const {
        data: messages,
        loadOlder,
        loadNewer,
        isLoading,
        reachedNewest,
        reachedOldest,
        direction,
    } = usePaginatedData<MessageType>({
        url: route("api.conversations.messages.index", {
            conversation: currentConversationId,
        }),
        transformData: (data) => data.reverse(),
    });

    useEffect(() => {
        const viewport = scrollViewportRef.current;
        const content = contentRef.current;
        if (!viewport || !content) return;

        if (isInitialLoad) {
            viewport.scrollTop = viewport.scrollHeight;
        }

        const referenceId = direction === "older" ? boundaryIdsRef.current.oldestId : boundaryIdsRef.current.newestId;

        const referenceMsg = document.querySelector(`#message-${referenceId}`);
        if (referenceMsg) {
            const msgEdge =
                direction === "older"
                    ? referenceMsg.getBoundingClientRect().top
                    : referenceMsg.getBoundingClientRect().bottom;
            const viewportEdge =
                direction === "older" ? viewport.getBoundingClientRect().top : viewport.getBoundingClientRect().bottom;

            viewport.scrollTop += msgEdge - viewportEdge;
        }

        if (messages.length > 0) {
            boundaryIdsRef.current = {
                oldestId: messages[0].id,
                newestId: messages[messages.length - 1].id,
            };
        }
    }, [messages]);

    const handleVisibleOlder = () => {
        if (reachedOldest) {
            const viewport = scrollViewportRef.current;
            viewport?.scrollTo({
                top: 50,
            });
        }

        loadOlder();
    };

    const handleVisibleNewer = () => {
        if (reachedNewest) {
            const viewport = scrollViewportRef.current;
            viewport?.scrollTo({
                top: viewport.scrollHeight - viewport.clientHeight - 50,
            });
        }
        loadNewer();
    };

    return (
        <div ref={scrollViewportRef} className="w-full h-full overflow-y-auto">
            <div ref={contentRef} className="flex flex-col gap-4">
                <WhenVisible onVisible={handleVisibleOlder} className="h-12" />
                {isLoading && (
                    <div className="flex items-center justify-center">
                        <div className="w-8 h-8 border-t-2 border-b-2 border-red-900 rounded-full animate-spin"></div>
                    </div>
                )}
                {messages.map((message) => (
                    <Message key={message.id} message={message} />
                ))}
                {isLoading && (
                    <div className="flex items-center justify-center">
                        <div className="w-8 h-8 border-t-2 border-b-2 border-red-900 rounded-full animate-spin"></div>
                    </div>
                )}
                <WhenVisible onVisible={handleVisibleNewer} className="h-12 " />
            </div>
        </div>
    );
}
