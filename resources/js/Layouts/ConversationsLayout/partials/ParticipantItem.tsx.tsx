import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { Button } from "@/Components/ui/button";
import { useChat } from "@/Context/ChatContext";
import { useInertiaRequest } from "@/Hooks/useInertiaRequest";
import { cn } from "@/lib/utils";
import { chatApi, useRemoveParticipantMutation } from "@/store/features/chat/chatApi";
import { useAppDispatch } from "@/store/hooks";
import { ConversationParticipant } from "@/types/model";
import { router, usePage } from "@inertiajs/react";
import { Loader2, LogOut, MessageSquarePlus } from "lucide-react";
import { toast } from "react-toastify";

interface ParticipantItemProps {
    participant: ConversationParticipant;
}

export function ParticipantItem({ participant }: ParticipantItemProps) {
    const { user: currentUser } = usePage().props.auth;
    const { currentConversation, conversations } = useChat();
    const dispatch = useAppDispatch();

    const { execute, isLoading } = useInertiaRequest({
        url: route("conversations.store"),
        method: "post",
        onSuccess: () => {
            dispatch(chatApi.util.invalidateTags(["Conversations"]));
            dispatch(chatApi.util.invalidateTags([{ type: "Participants", id: currentConversation.id }]));
            router.visit(route("conversations.index"));
        },
    });

    const [removeParticipant, { isLoading: isLeaving }] = useRemoveParticipantMutation();

    const conversation = conversations.data.find((c) => c.id === currentConversation.id);
    const isGroupConversation = conversation?.is_group;

    const handleStartConversation = (participantId: number) => {
        if (currentUser.id === participantId || isLoading) return;
        execute({ user_id: participantId });
    };

    const handleLeaveGroup = () => {
        if (isLeaving) return;

        removeParticipant({
            conversationId: currentConversation.id,
            participantId: currentUser.id,
        })
            .then(() => {
                toast.success("You have left the group.");
                router.visit(route("conversations.index"));
                dispatch(chatApi.util.invalidateTags(["Conversations"]));
            })
            .catch((error) => {
                toast.error(error.data?.message || "Failed to leave the group.");
            });
    };

    const isCurrentUser = currentUser.id === participant.id;

    return (
        <div
            className={cn(
                "flex items-center justify-between p-2 rounded-lg",
                isCurrentUser ? "bg-primary/10 text-primary" : "hover:bg-muted",
            )}
        >
            <div className="flex items-center">
                <Avatar className="mr-3">
                    <AvatarImage src={participant.avatar} alt={participant.name} />
                    <AvatarFallback>{participant.name[0]}</AvatarFallback>
                </Avatar>
                <span className="font-medium">
                    {participant.name} {participant.surname} {isCurrentUser && "(You)"}
                </span>
            </div>
            {isCurrentUser && isGroupConversation && (
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleLeaveGroup}
                    className="ml-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                    disabled={isLeaving}
                    title="Leave group"
                >
                    {isLeaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
                </Button>
            )}

            {!isCurrentUser && !participant?.has_conversation && (
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleStartConversation(participant.id)}
                    className="ml-2"
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                        <MessageSquarePlus className="w-4 h-4" />
                    )}
                </Button>
            )}
        </div>
    );
}
