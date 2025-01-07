import Spinner from "@/Components/Spinner";
import { useChat } from "@/Context/ChatContext";
import InfiniteScroll from "react-infinite-scroll-component";
import ConversationItem from "./ConversationItem";

export default function ConversationList() {
    const { conversations } = useChat();

    return (
        <div id="conversationScrollableDiv" className="h-full overflow-y-auto scrollbar-primary">
            <InfiniteScroll
                dataLength={conversations.data.length}
                next={() => conversations.fetchData()}
                hasMore={conversations.hasMorePages}
                loader={<Spinner />}
                className="flex flex-col gap-4 "
                scrollableTarget="conversationScrollableDiv"
            >
                <div className="w-full h-full space-y-4">
                    {conversations.data.map((conversation) => (
                        <ConversationItem key={conversation.id} conversation={conversation} />
                    ))}
                </div>
            </InfiniteScroll>
        </div>
    );
}
