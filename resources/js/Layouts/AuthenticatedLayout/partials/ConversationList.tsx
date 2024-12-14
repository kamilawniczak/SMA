import { useChat } from "@/Context/ChatContext";
import ConversationItem from "./ConversationItem";
import InfiniteScroll from "react-infinite-scroll-component";

export default function ConversationList() {
    const { fetchMoreConversations, conversations, hasMoreConversations } =
        useChat();

    return (
        <div
            id="conversationScrollableDiv"
            className="flex flex-col h-full overflow-y-auto"
        >
            <InfiniteScroll
                dataLength={conversations.length}
                next={async () => await fetchMoreConversations()}
                hasMore={hasMoreConversations}
                loader={
                    <div className="flex justify-center my-4">
                        <div className="w-8 h-8 border-4 border-gray-200 rounded-full border-t-blue-500 animate-spin"></div>
                    </div>
                }
                className="flex flex-col gap-4 p-4"
                scrollableTarget="conversationScrollableDiv"
            >
                <div className="w-full h-full space-y-4">
                    {conversations.map((conversation) => (
                        <ConversationItem
                            key={conversation.id}
                            conversation={conversation}
                        />
                    ))}
                </div>
            </InfiniteScroll>
        </div>
    );
}
