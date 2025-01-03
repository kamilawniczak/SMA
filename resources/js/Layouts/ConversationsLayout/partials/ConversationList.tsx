import Spinner from "@/Components/Spinner";
import { useChat } from "@/Context/ChatContext";
import InfiniteScroll from "react-infinite-scroll-component";
import ConversationItem from "./ConversationItem";

export default function ConversationList() {
    const { fetchMoreConversations, conversations, hasMoreConversations } = useChat();

    return (
        <div id="conversationScrollableDiv" className="h-full overflow-y-auto scrollbar-primary">
            <InfiniteScroll
                dataLength={conversations.length}
                next={() => fetchMoreConversations()}
                hasMore={hasMoreConversations}
                loader={<Spinner />}
                className="flex flex-col gap-4 "
                scrollableTarget="conversationScrollableDiv"
            >
                <div className="w-full h-full space-y-4">
                    {conversations.map((conversation) => (
                        <ConversationItem key={conversation.id} conversation={conversation} />
                    ))}
                </div>
            </InfiniteScroll>
        </div>
    );
}
