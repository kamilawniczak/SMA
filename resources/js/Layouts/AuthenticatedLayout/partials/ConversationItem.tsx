import React from "react";
import { Users } from "lucide-react";

export default function ConversationItem({
    conversation,
}: ConversationItemProps) {
    return (
        <div className="flex flex-col items-start flex-1 overflow-hidden text-sm">
            <div className="flex items-center justify-between w-full mb-1">
                <span className="font-semibold truncate">
                    {conversation.name}
                </span>
                <span className="text-xs whitespace-nowrap text-muted-foreground">
                    {conversation.date}
                </span>
            </div>
            <div className="flex items-center justify-between w-full">
                <span className="flex items-center w-full text-sm text-left truncate text-muted-foreground">
                    {conversation.isGroup && (
                        <Users className="flex-shrink-0 w-3 h-3 mr-1 text-muted-foreground" />
                    )}
                    <span className="truncate">{conversation.message}</span>
                </span>
                {conversation.unreadCount > 0 && (
                    <div className="flex items-center justify-center flex-shrink-0 w-5 h-5 ml-2 text-xs rounded-full bg-primary text-primary-foreground">
                        {conversation.unreadCount}
                    </div>
                )}
            </div>
        </div>
    );
}

interface Conversation {
    name: string;
    date: string;
    isGroup: boolean;
    message: string;
    unreadCount: number;
}

interface ConversationItemProps {
    conversation: Conversation;
}
