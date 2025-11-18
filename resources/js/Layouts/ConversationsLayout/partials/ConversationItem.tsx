import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { Badge } from "@/Components/ui/badge";
import { useChat } from "@/Context/ChatContext";
import { cn } from "@/lib/utils";
import { Conversation } from "@/types/model";
import { router, usePage } from "@inertiajs/react";
import { formatDistanceToNow } from "date-fns/formatDistanceToNow";
import { parseISO } from "date-fns/parseISO";
import { Users } from "lucide-react";
import { useMemo } from "react";
import TypingIndicator from "./TypingIndicator";

interface ConversationItemProps {
    item: Conversation;
}

const getLastSeen = (date: string | null) => {
    if (!date) return null;
    try {
        const parsedDate = parseISO(date);
        return formatDistanceToNow(parsedDate, { addSuffix: true });
    } catch (error) {
        return null;
    }
};

export default function ConversationItem({ item: conversation }: ConversationItemProps) {
    const { currentConversation, typing, onlineUsers } = useChat();
    const {
        props: {
            auth: { user: currentUser },
        },
    } = usePage();

    const isActive = currentConversation.id === conversation.id;

    const isOnline = useMemo(() => {
        if (conversation.is_group) {
            return conversation.participants?.some(
                (participant) => participant.id !== currentUser.id && !!onlineUsers[participant.id],
            );
        }

        const otherParticipant = conversation.participants?.find((p) => p.id !== currentUser.id);
        return otherParticipant ? !!onlineUsers[otherParticipant.id] : false;
    }, [conversation, currentUser.id, onlineUsers]);

    const isTyping = (conversationId: number) => {
        return !!typing.users?.[conversationId]?.length;
    };

    const handleConversationClick = () => {
        if (!isActive) {
            router.visit(route("conversations.show", conversation.id), {
                preserveState: true,
                preserveScroll: true,
            });
        }
    };

    return (
        <button
            onClick={handleConversationClick}
            className={cn(
                "relative flex items-center w-full gap-3 px-4 py-2 text-left transition-colors duration-200 rounded-none hover:bg-accent",
                isActive && "bg-accent",
            )}
        >
            <div className="relative flex-shrink-0">
                <Avatar className="w-12 h-12">
                    <AvatarImage
                        src={conversation.avatar}
                        className="object-cover w-full h-full"
                        key={conversation.avatar} // Klucz do wymuszenia re-renderu przy zmianie URL
                    />
                    <AvatarFallback>{conversation.name?.[0]?.toUpperCase()}</AvatarFallback>
                </Avatar>
                {/* Wskaźnik jest teraz renderowany zawsze, ale jego kolor zależy od `isOnline` */}
                <span
                    className={cn(
                        "absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-background",
                        isOnline ? "bg-green-500" : "bg-gray-300",
                    )}
                />
            </div>

            <div className="flex flex-col items-start flex-1 overflow-hidden text-sm">
                <div className="flex items-center justify-between w-full mb-1">
                    <span className="font-semibold truncate">{conversation.name}</span>
                    <span className="ml-2 text-xs text-muted-foreground whitespace-nowrap">
                        {/* Wyświetl 'online' jeśli ktoś jest aktywny, w przeciwnym razie `last_seen` */}
                        {isOnline ? "online" : getLastSeen(conversation.last_seen)}
                    </span>
                </div>
                <div className="flex items-center justify-between w-full">
                    <span className="flex items-center w-4/5 text-sm text-left text-muted-foreground">
                        {conversation.is_group && <Users className="flex-shrink-0 inline w-3 h-3 mr-1" />}
                        <span className="truncate">
                            {isTyping(conversation.id) ? (
                                <TypingIndicator className="items-center h-5" />
                            ) : (
                                conversation.last_message?.content
                            )}
                        </span>
                    </span>
                    {!!conversation.unread_count && (
                        <Badge className="rounded-full" variant="secondary">
                            {conversation.unread_count}
                        </Badge>
                    )}
                </div>
            </div>
        </button>
    );
}
