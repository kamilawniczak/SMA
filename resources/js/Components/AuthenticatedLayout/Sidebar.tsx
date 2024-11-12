import React from "react";
import { ChevronRight, ChevronLeft, Users } from "lucide-react";
import { Button } from "@/Components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { ScrollArea } from "@/Components/ui/scroll-area";
import { cn } from "@/lib/utils";

export default function Sidebar({
    isCollapsed,
    setIsCollapsed,
    conversations = [],
}: SidebarProps) {
    return (
        <div
            className={cn(
                "relative flex flex-col border-r transition-all duration-300 ",
                isCollapsed ? "w-20" : "w-80"
            )}
        >
            <Button
                variant="ghost"
                size="icon"
                className="absolute z-20 w-8 h-8 border rounded-full -right-4 top-6 bg-background"
                onClick={() => setIsCollapsed(!isCollapsed)}
            >
                {isCollapsed ? (
                    <ChevronRight className="w-4 h-4" />
                ) : (
                    <ChevronLeft className="w-4 h-4" />
                )}
            </Button>
            <div className="flex items-center h-16 px-4 border-b">
                <div
                    className={cn(
                        "flex items-center gap-2",
                        isCollapsed && "justify-center w-full"
                    )}
                >
                    <Avatar className="w-8 h-8">
                        <AvatarImage src="/placeholder.svg" />
                        <AvatarFallback>LC</AvatarFallback>
                    </Avatar>
                    {!isCollapsed && (
                        <span className="font-semibold">Chat App</span>
                    )}
                </div>
            </div>
            <ScrollArea className="flex-1">
                <div className="px-2 py-2">
                    {conversations.map((conversation) => (
                        <button
                            key={conversation.id}
                            className="relative flex items-center w-full gap-3 p-3 transition-colors duration-200 rounded-lg hover:bg-accent"
                        >
                            <div className="relative flex-shrink-0">
                                <Avatar className="w-12 h-12">
                                    <AvatarImage src={conversation.avatar} />
                                    <AvatarFallback>
                                        {conversation.name[0]}
                                    </AvatarFallback>
                                </Avatar>
                                <span
                                    className={cn(
                                        "absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-background",
                                        conversation.isOnline
                                            ? "bg-green-500"
                                            : "bg-gray-300"
                                    )}
                                />
                            </div>
                            {!isCollapsed && (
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
                                        <span className="flex items-center w-full text-sm text-left text-muted-foreground">
                                            {conversation.isGroup && (
                                                <Users className="flex-shrink-0 w-3 h-3 mr-1 text-muted-foreground" />
                                            )}
                                            <span className="truncate">
                                                {conversation.message}
                                            </span>
                                        </span>
                                        {conversation.unreadCount > 0 && (
                                            <div className="flex items-center justify-center flex-shrink-0 w-5 h-5 ml-2 text-xs rounded-full bg-primary text-primary-foreground">
                                                {conversation.unreadCount}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </button>
                    ))}
                </div>
            </ScrollArea>
        </div>
    );
}

type Conversation = {
    id: number;
    name: string;
    message: string;
    date: string;
    avatar: string;
    unreadCount: number;
    isOnline: boolean;
    isGroup: boolean;
};

interface SidebarProps {
    isCollapsed: boolean;
    setIsCollapsed: (value: boolean) => void;
    conversations: Conversation[];
}
