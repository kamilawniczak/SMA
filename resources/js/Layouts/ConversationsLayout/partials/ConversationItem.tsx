import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { Badge } from "@/Components/ui/badge";
import { useChat } from "@/Context/ChatContext";
import { cn } from "@/lib/utils";
import { Conversation } from "@/types/model";
import { router } from "@inertiajs/react";
import { formatDistanceToNow } from "date-fns/formatDistanceToNow";
import { parseISO } from "date-fns/parseISO";
import { Users } from "lucide-react";
import TypingIndicator from "./TypingIndicator";
interface ConversationItemProps {
    item: Conversation;
}

const getLastSeen = (date: string | null) => {
    if (!date) return;

    return formatDistanceToNow(parseISO(date), {
        addSuffix: true,
    });
};

export default function ConversationItem({ item: conversation }: ConversationItemProps) {
    const { currentConversation, typing } = useChat();

    const isActive = (conversationId: number) => {
        if (!currentConversation.id) return false;

        return +conversationId === +currentConversation.id;
    };
    const isTyping = (conversationId: number) => {
        return typing.users?.[conversationId]?.length > 0;
    };

    const handleConversationClick = () => {
        if (!isActive(conversation.id)) {
            router.visit(route("conversations.show", conversation.id), {
                preserveState: true,
                preserveScroll: true,
            });
        }
    };

    return (
        <button
            className={cn(
                "relative flex items-center w-full gap-3 px-4 py-2 transition-colors duration-200 rounded-none hover:bg-accent",
                isActive(conversation.id) && "bg-accent",
            )}
            onClick={handleConversationClick}
        >
            <div className="relative flex-shrink-0">
                <Avatar className="w-12 h-12 ">
                    <AvatarImage
                        src={conversation.avatar}
                        className="object-cover w-full h-full "
                        key={conversation.avatar}
                    />
                    <AvatarFallback>{conversation.name?.[0]}</AvatarFallback>
                </Avatar>
                <span
                    className={cn(
                        "absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-background",
                        conversation.is_online ? "bg-green-500 " : "bg-gray-300",
                    )}
                />
            </div>

            <div className="flex flex-col items-start flex-1 overflow-hidden text-sm">
                <div className="flex items-center justify-between w-full mb-1">
                    <span className="font-semibold truncate">{conversation.name}</span>

                    <span className="ml-2 text-xs text-muted-foreground whitespace-nowrap">
                        {conversation.is_online || getLastSeen(conversation.last_seen)}
                    </span>
                </div>
                <div className="flex items-center justify-between w-full">
                    <span className="flex items-center w-4/5 text-sm text-left text-muted-foreground">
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
                        <Badge className="rounded-full" variant="secondary">
                            {conversation.unread_count}
                        </Badge>
                    )}
                </div>
            </div>
        </button>
    );
}
