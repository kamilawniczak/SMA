import { Link } from "@inertiajs/react";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "../../../Components/ui/avatar";
import { Badge } from "../../../Components/ui/badge";
import { Users } from "lucide-react";
import { ScrollArea } from "../../../Components/ui/scroll-area";
import { cn } from "@/lib/utils";

export default function ConversationList({
    conversations,
}: ConversationListProps) {
    return (
        <ScrollArea>
            <div className="py-2">
                {conversations.map((conversation) => (
                    <Link
                        href={route("conversation.show", conversation.id)}
                        key={conversation.id}
                    >
                        <button className="relative flex items-center w-full gap-3 px-4 py-2 transition-colors duration-200 rounded-none hover:bg-accent">
                            <div className="relative flex-shrink-0">
                                <Avatar className="w-12 h-12">
                                    <AvatarImage
                                        src={conversation.avatar}
                                        className="object-cover w-full h-full"
                                    />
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

                            <div className="flex flex-col items-start flex-1 overflow-hidden text-sm">
                                <div className="flex items-center justify-between w-full mb-1">
                                    <span className="font-semibold truncate">
                                        {conversation.name}
                                    </span>
                                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                                        {conversation.date}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between w-full">
                                    <span className="flex items-center w-full text-sm text-left text-muted-foreground">
                                        {conversation.isGroup && (
                                            <Users className="flex-shrink-0 inline w-3 h-3 mr-1 text-muted-foreground" />
                                        )}
                                        <span className="truncate">
                                            {conversation.message}
                                        </span>
                                    </span>
                                    {!!conversation.unreadCount && (
                                        <Badge
                                            className="rounded-full"
                                            variant="secondary"
                                        >
                                            {conversation.unreadCount}
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </button>
                    </Link>
                ))}
            </div>
        </ScrollArea>
    );
}

interface ConversationListProps {
    conversations: Conversation[];
}
interface Conversation {
    id: number | string;
    avatar: string;
    name: string;
    date: string;
    isOnline: boolean;
    isGroup: boolean;
    message: string;
    unreadCount: number;
}
