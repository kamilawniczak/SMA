import { useEffect, useRef } from "react";
import { ScrollArea } from "@/Components/ui/scroll-area";
import Message from "./Message";
import { User } from "@/types/model";

export default function ChatArea({ messages = [] }: ChatAreaProps) {
    const scrollAreaRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTop =
                scrollAreaRef.current.scrollHeight;
        }
    }, [messages]);

    return (
        <ScrollArea ref={scrollAreaRef} className="h-full">
            <div className="h-full p-4 space-y-4">
                {messages.map((message) => (
                    <Message key={message.id} message={message} />
                ))}
            </div>
        </ScrollArea>
    );
}

type Message = {
    id: number;
    content: string;
    sender: User;
    timestamp: string;
    status: "sent" | "delivered" | "read";
    isOwn: boolean;
    images?: string[];
};

interface ChatAreaProps {
    messages: Message[];
}
