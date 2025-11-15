import { BidirectionalInfiniteScroll } from "@/Components/BidirectionalInfiniteScroll";
import Spinner from "@/Components/Spinner";
import { useChat } from "@/Context/ChatContext";
import ConversationsLayout from "@/Layouts/ConversationsLayout";
import { chatApi } from "@/store/features/chat/chatApi";
import { useAppDispatch } from "@/store/hooks";
import { RootState } from "@/store/store";
import { usePage } from "@inertiajs/react";
import { useEffect } from "react";
import Message from "./partials/Message"; // Upewnij się, że ścieżka do Message jest poprawna

export default function ShowConservation({ conversationId }: { conversationId: number }) {
    const { messages, currentConversation } = useChat();
    const {
        props: {
            auth: { user },
        },
    } = usePage();
    const dispatch = useAppDispatch();
    const { data, hasMoreNewer, hasMoreOlder, loadNewer, loadOlder, isInitialLoad, emptyStateMessage } = messages;

    const lastUnreadMessage = [...data]
        .reverse()
        .find((msg) => msg.sender.id !== user?.id && String(msg.status).toLowerCase() !== "read");
    const lastUnreadMessageId = lastUnreadMessage ? lastUnreadMessage.id : null;

    useEffect(() => {
        currentConversation.setId(conversationId);
        dispatch((dispatch, getState) => {
            const state = getState() as RootState;
            const cacheEntries = state[chatApi.reducerPath].queries;

            for (const key in cacheEntries) {
                const entry = cacheEntries[key];
                if (entry?.endpointName === "getConversations") {
                    dispatch(
                        chatApi.util.updateQueryData("getConversations", entry.originalArgs, (draft) => {
                            const conversation = draft.pages
                                .flatMap((p) => p.data)
                                .find((c) => c.id === conversationId);
                            if (conversation) {
                                conversation.unread_count = 0;
                            }
                        }),
                    );
                }
            }
        });

        return () => {
            currentConversation.setId(NaN);
        };
    }, [conversationId]);

    return (
        <BidirectionalInfiniteScroll
            isInitialLoad={isInitialLoad}
            emptyStateMessage={emptyStateMessage}
            loadMoreTop={async () => loadOlder()}
            loadMoreBottom={async () => loadNewer()}
            hasMoreTop={hasMoreOlder}
            hasMoreBottom={hasMoreNewer}
            loadingComponent={<Spinner />}
            initialPosition="bottom"
        >
            {data.map((message) => (
                <Message
                    key={message.id}
                    message={{
                        ...message,
                        isOwn: message.sender.id === user?.id,
                    }}
                    isLastUnread={message.id === lastUnreadMessageId}
                    onVisible={messages.markAsRead}
                />
            ))}
        </BidirectionalInfiniteScroll>
    );
}

ShowConservation.layout = (page: React.ReactNode) => <ConversationsLayout children={page} title="Conversation" />;
