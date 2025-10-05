import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { Button } from "@/Components/ui/button";
import { useInertiaRequest } from "@/Hooks/useInertiaRequest";
import { cn } from "@/lib/utils";
import { ConversationParticipant } from "@/types/model";
import { usePage } from "@inertiajs/react";
import { Loader2, MessageSquarePlus } from "lucide-react";

interface ParticipantItemProps {
    participant: ConversationParticipant;
}

export function ParticipantItem({ participant }: ParticipantItemProps) {
    const { user: currentUser } = usePage().props.auth;

    const { execute, isLoading } = useInertiaRequest({
        url: route("conversations.store"),
        method: "post",
    });

    const handleStartConversation = (participantId: number) => {
        if (currentUser.id === participantId || isLoading) return;
        execute({ user_id: participantId });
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
