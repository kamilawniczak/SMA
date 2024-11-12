import { useEffect, useRef } from "react";
import { Check, MoreVertical } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { ScrollArea } from "@/Components/ui/scroll-area";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/Components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { Button } from "@/Components/ui/button";

export default function ChatArea({ messages, isCollapsed }: ChatAreaProps) {
    const scrollAreaRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTop =
                scrollAreaRef.current.scrollHeight;
        }
    }, [messages]);

    return (
        <div className="flex flex-col flex-1 pt-16 pb-20">
            <ScrollArea className="flex-1" ref={scrollAreaRef}>
                <div className="p-4 space-y-4">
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
                                            {message.images.map(
                                                (img, index) => (
                                                    <img
                                                        key={index}
                                                        src={img}
                                                        alt={`Attached image ${
                                                            index + 1
                                                        }`}
                                                        className="h-auto max-w-full rounded-md"
                                                    />
                                                )
                                            )}
                                        </div>
                                    )}
                                </div>
                                {message.isOwn && (
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                        <span>{message.timestamp}</span>
                                        {message.status === "sent" && (
                                            <Check className="w-3 h-3" />
                                        )}
                                        {message.status === "delivered" && (
                                            <Check className="w-3 h-3" />
                                        )}
                                        {message.status === "read" && (
                                            <div className="flex">
                                                <Check className="w-3 h-3" />
                                                <Check className="w-3 h-3 -ml-1" />
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                            {message.isOwn && (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="w-8 h-8"
                                        >
                                            <MoreVertical className="w-4 h-4" />
                                            <span className="sr-only">
                                                More options
                                            </span>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem>
                                            Edit
                                        </DropdownMenuItem>
                                        <DropdownMenuItem>
                                            Delete
                                        </DropdownMenuItem>
                                        <DropdownMenuItem>
                                            Forward
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            )}
                        </div>
                    ))}
                </div>
            </ScrollArea>
        </div>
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
    isCollapsed: boolean;
}
