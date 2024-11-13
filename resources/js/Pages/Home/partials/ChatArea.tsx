import { useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { ScrollArea } from "@/Components/ui/scroll-area";

import { cn } from "@/lib/utils";
import DropdownMenu from "@/Components/DropdownMenu";
import { options } from "../constants";
import MessageStatus from "./MessageStatus";

export default function ChatArea({ messages = [] }: ChatAreaProps) {
    const scrollAreaRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTop =
                scrollAreaRef.current.scrollHeight;
        }
    }, [messages]);

    return (
        <ScrollArea ref={scrollAreaRef}>
            <div className="h-full p-4 space-y-4">
                {messages.map((message) => (
                    <div
                        key={message.id}
                        className={cn(
                            "flex gap-3",
                            message.isOwn && "justify-end"
                        )}
                    >
                        {!message.isOwn && (
                            <Avatar className="w-8 h-8">
                                <AvatarImage src="/placeholder.svg" />
                                <AvatarFallback>
                                    {message.sender[0]}
                                </AvatarFallback>
                            </Avatar>
                        )}
                        <div
                            className={cn(
                                "flex max-w-[70%] flex-col gap-1",
                                message.isOwn && "items-end"
                            )}
                        >
                            {!message.isOwn && (
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-semibold">
                                        {message.sender}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {message.timestamp}
                                    </span>
                                </div>
                            )}
                            <div
                                className={cn(
                                    "rounded-lg p-3",
                                    message.isOwn
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted"
                                )}
                            >
                                <p className="text-sm">{message.content}</p>
                                {message.images && (
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {message.images.map((img, index) => (
                                            <img
                                                key={index}
                                                src={img}
                                                alt={`Attached image ${
                                                    index + 1
                                                }`}
                                                className="h-auto max-w-full rounded-md"
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                            {message.isOwn && (
                                <MessageStatus
                                    timestamp={message.timestamp}
                                    status={message.status}
                                />
                            )}
                        </div>
                        {message.isOwn && <DropdownMenu options={options} />}
                    </div>
                ))}
            </div>
        </ScrollArea>
    );
}

type Message = {
    id: number;
    content: string;
    sender: string;
    timestamp: string;
    status: "sent" | "delivered" | "read";
    isOwn: boolean;
    images?: string[];
};

interface ChatAreaProps {
    messages: Message[];
}
