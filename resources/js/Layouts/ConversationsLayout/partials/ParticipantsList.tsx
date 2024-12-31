import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { Button } from "@/Components/ui/button";
import { ScrollArea } from "@/Components/ui/scroll-area";
import { useInertiaRequest } from "@/Hooks/useInertiaRequest";
import { cn } from "@/lib/utils";
import { UserResource } from "@/types/model";

import { usePage } from "@inertiajs/react";
import { MessageSquarePlus } from "lucide-react";

interface ParticipantsListProps {
    participants: UserResource[];
}

export function ParticipantsList({ participants }: ParticipantsListProps) {
    const { user: currentUser } = usePage().props.auth;

    const { execute, isLoading } = useInertiaRequest({
        url: route("conversations.store"),
        method: "post",
    });

    const handleStartConversation = (participantId: number) => {
        execute({ user_id: participantId });
    };

    return (
        <ScrollArea className="pr-4 mt-3 max-h-96">
            <div className="space-y-2">
                {participants.map((participant) => (
                    <div
                        key={participant.id}
                        className={cn(
                            "flex items-center justify-between p-2 rounded-lg",
                            participant.id === currentUser.id ? "bg-primary/10 text-primary" : "hover:bg-muted",
                        )}
                    >
                        <div className="flex items-center">
                            <Avatar className="mr-3">
                                <AvatarImage src={participant.avatar} alt={participant.name} />
                                <AvatarFallback>{participant.name[0]}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium">
                                {participant.name} {participant.surname} {participant.id === currentUser.id && "(You)"}
                            </span>
                        </div>

                        {participant.id !== currentUser.id && !participant?.has_conversation && (
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleStartConversation(participant.id)}
                                className="ml-2"
                            >
                                <MessageSquarePlus className="w-4 h-4" />
                            </Button>
                        )}
                    </div>
                ))}
            </div>
        </ScrollArea>
    );
}
