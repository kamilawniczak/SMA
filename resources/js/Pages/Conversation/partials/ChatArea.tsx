import BidirectionalInfiniteScroll from "@/Components/BidirectionalInfiniteScroll";
import { useChat } from "@/Context/ChatContext";
import Message from "./Message";

export default function ChatArea() {
    const { messages } = useChat();

    const { data, loadOlder, loadNewer, isLoading, reachedNewest, reachedOldest, direction } = messages;

    return (
        <BidirectionalInfiniteScroll
            items={data}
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
