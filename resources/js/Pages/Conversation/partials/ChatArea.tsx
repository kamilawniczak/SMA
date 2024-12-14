import Message from "./Message";

import { useChat } from "@/Context/ChatContext";
import { MessageCircleMore } from "lucide-react";
import InfiniteScroll from "react-infinite-scroll-component";

export default function ChatArea() {
    const { fetchOlderMessages, messages, hasMoreMessages } = useChat();

    return (
        <div
            id="scrollableDiv"
            className="flex flex-col-reverse h-full overflow-y-auto "
        >
            <InfiniteScroll
                dataLength={messages.length}
                next={async () => await fetchOlderMessages()}
                hasMore={hasMoreMessages}
                loader={
                    <div className="flex justify-center my-4">
                        <div className="w-8 h-8 border-4 border-gray-200 rounded-full border-t-blue-500 animate-spin"></div>
                    </div>
                }
                endMessage={
                    <div className="flex flex-col items-center my-4 text-gray-500">
                        <MessageCircleMore size={32} className="mb-2" />
                        <p className="text-lg font-semibold">
                            No more messages
                        </p>
                        <p className="text-sm">
                            You have reached the start of the conversation.
                        </p>
                    </div>
                }
                inverse={true}
                className="flex flex-col-reverse gap-4 p-4"
                initialScrollY={0}
                scrollableTarget="scrollableDiv"
            >
                <div className="w-full h-full space-y-4">
                    {messages.map((message) => (
                        <Message key={message.id} message={message} />
                    ))}
                </div>
            </InfiniteScroll>
        </div>
    );
}
