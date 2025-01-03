import InfiniteScroll from "@/Components/InfiniteScroll";
import { useChat } from "@/Context/ChatContext";
import { useBidirectionalInfiniteScroll } from "@/Hooks/useBidirectionalInfiniteScroll";
import { Message as MessageType } from "@/types/model";
import Message from "./Message";

export default function ChatArea() {
    const { currentConversationId } = useChat();

    const {
        data: messages,
        loadOlder,
        loadNewer,
        isLoading,
        reachedNewest,
        reachedOldest,
        direction,
    } = useBidirectionalInfiniteScroll<MessageType>({
        url: route("api.conversations.messages.index", {
            conversation: currentConversationId,
        }),
        transformData: (data) => data.reverse(),
    });

    return (
        <InfiniteScroll
            items={messages}
            renderItem={(message) => <Message message={message} />}
            onLoadOlder={loadOlder}
            onLoadNewer={loadNewer}
            isLoadingOlder={isLoading}
            isLoadingNewer={isLoading}
            reachedOldest={reachedOldest}
            reachedNewest={reachedNewest}
            direction={direction}
            getItemId={(message) => message.id}
        />
    );
}
