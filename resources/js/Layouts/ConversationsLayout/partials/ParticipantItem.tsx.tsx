import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { Button } from "@/Components/ui/button";
import { useChat } from "@/Context/ChatContext";
import { useInertiaRequest } from "@/Hooks/useInertiaRequest";
import { cn } from "@/lib/utils";
import { chatApi } from "@/store/features/chat/chatApi";
import { useAppDispatch } from "@/store/hooks";
import { ConversationParticipant } from "@/types/model";
import { router, useForm, usePage } from "@inertiajs/react";
import { Loader2, LogOut, MessageSquarePlus } from "lucide-react";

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
        },
    });

    const { delete: leaveGroup, processing: isLeaving } = useForm();

    const conversation = conversations.data.find((c) => c.id === currentConversation.id);
    const isGroupConversation = conversation?.is_group;

    const handleStartConversation = (participantId: number) => {
        if (currentUser.id === participantId || isLoading) return;
        execute({ user_id: participantId });
    };

    const handleLeaveGroup = () => {
        if (isLeaving) return;

        leaveGroup(
            route("conversations.participants.destroy", {
                conversation: currentConversation.id,
                user: currentUser.id,
            }),
            {
                onSuccess: () => {
                    dispatch(
                        chatApi.util.invalidateTags([
                            "Conversations",
                            { type: "Participants", id: currentConversation.id },
                        ]),
                    );

                    router.visit(route("conversations.index"));
                },
            },
        );
    };
    console.log(conversations);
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
