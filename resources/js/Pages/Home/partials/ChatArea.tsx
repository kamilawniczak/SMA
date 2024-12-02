import { useEffect, useRef, useState } from "react";
import { ScrollArea } from "@/Components/ui/scroll-area";
import Message from "./Message";
import { User } from "@/types/model";
import WhenVisible from "@/Components/WhenVisible";
import { useChat } from "@/Context/ChatContext";
import { usePage } from "@inertiajs/react";
import InfiniteScroll from "react-infinite-scroll-component";

export default function ChatArea() {
    const { fetchOlderMessages, messages, hasMorePages, addMessagesAtStart } =
        useChat();
    const { url } = usePage();

    const conversationId = parseInt(url.split("/").pop() || "0", 10);

    useEffect(() => {
        const fetchMessages = async () => {
            await fetchOlderMessages(conversationId);
        };

        fetchMessages();
    }, [conversationId]);

    return (
        <div
            id="scrollableDiv"
            style={{
                height: "100%",
                overflow: "auto",
                display: "flex",
                flexDirection: "column-reverse",
            }}
        >
            <InfiniteScroll
                dataLength={messages.length}
                next={async () => await fetchOlderMessages(conversationId)}
                hasMore={hasMorePages}
                loader={<h4>Loading...</h4>}
                endMessage={
                    <p style={{ textAlign: "center" }}>
                        <b>Yay! You have seen it all</b>
                    </p>
                }
                inverse={true}
                style={{ display: "flex", flexDirection: "column-reverse" }}
                scrollableTarget="scrollableDiv"
                className="gap-4 p-4"
            >
                {messages.map((message) => (
                    <Message key={message.id} message={message} />
                ))}
            </InfiniteScroll>
        </div>
    );
}
