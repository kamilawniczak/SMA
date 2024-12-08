import { Link, usePage } from "@inertiajs/react";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "../../../Components/ui/avatar";
import { Badge } from "../../../Components/ui/badge";
import { Users } from "lucide-react";
import { ScrollArea } from "../../../Components/ui/scroll-area";
import { cn } from "@/lib/utils";

import { formatDistanceToNow } from "date-fns/formatDistanceToNow";
import { parseISO } from "date-fns/parseISO";
import { useChat } from "@/Context/ChatContext";
import TypingIndicator from "./TypingIndicator";

const getLastSeen = (date: string | null) => {
    if (!date) return;

    return formatDistanceToNow(parseISO(date), {
        addSuffix: true,
    });
};

export default function ConversationList() {
    const {
        conversations = [],
        currentConversationId,
        typingUsers,
    } = useChat();

    const isActive = (conversationId: number) => {
        if (!currentConversationId) return false;

        return +conversationId === +currentConversationId;
    };
    const isTyping = (conversationId: number) => {
        if (!currentConversationId) return false;
        return typingUsers?.[conversationId]?.length > 0;
    };

    return (
        <ScrollArea>
            <div className="py-2">
                {conversations.map((conversation) => (
                    <Link
                        href={route("conversations.show", conversation.id)}
                        key={conversation.id}
                    >
                        <button
                            className={cn(
                                "relative flex items-center w-full gap-3 px-4 py-2 transition-colors duration-200 rounded-none hover:bg-accent",
                                isActive(conversation.id) && "bg-accent"
                            )}
                        >
                            <div className="relative flex-shrink-0">
                                <Avatar className="w-12 h-12 ">
                                    <AvatarImage
                                        src={conversation.avatar}
                                        className="object-cover w-full h-full "
                                    />
                                    <AvatarFallback>
                                        {conversation.name?.[0]}
                                    </AvatarFallback>
                                </Avatar>
                                <span
                                    className={cn(
                                        "absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-background",
                                        conversation.is_online
                                            ? "bg-green-500 "
                                            : "bg-gray-300"
                                    )}
                                />
                            </div>

                            <div className="flex flex-col items-start flex-1 overflow-hidden text-sm">
                                <div className="flex items-center justify-between w-full mb-1">
                                    <span className="font-semibold truncate">
                                        {conversation.name}
                                    </span>

                                    <span className="ml-2 text-xs text-muted-foreground whitespace-nowrap">
                                        {getLastSeen(conversation.last_seen)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between w-full">
                                    <span className="flex items-center w-full text-sm text-left text-muted-foreground">
                                        {conversation.is_group && (
                                            <Users className="flex-shrink-0 inline w-3 h-3 mr-1 text-muted-foreground" />
                                        )}
                                        <span className="truncate">
                                            {isTyping(conversation.id) ? (
                                                <TypingIndicator className="items-center h-5" />
                                            ) : (
                                                conversation.last_message
                                            )}
                                        </span>
                                    </span>
                                    {!!conversation.unread_count && (
                                        <Badge
                                            className="rounded-full"
                                            variant="secondary"
                                        >
                                            {conversation.unread_count}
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
