import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { cn } from "@/lib/utils";
import { UserResource } from "@/types/model";

import { usePage } from "@inertiajs/react";

interface ParticipantsListProps {
    participants: UserResource[];
}

export function ParticipantsList({ participants }: ParticipantsListProps) {
    const { user: currentUser } = usePage().props.auth;

    return (
        <div className="mt-4 space-y-2">
            {participants.map((participant) => (
                <div
                    key={participant.id}
                    className={cn(
                        "flex items-center p-2 rounded-lg",
                        participant.id === currentUser.id ? "bg-primary/10 text-primary" : "hover:bg-muted",
                    )}
                >
                    <Avatar className="mr-3">
                        <AvatarImage src={participant.avatar} alt={participant.name} />
                        <AvatarFallback>{participant.name[0]}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium">
                        {participant.name} {participant.id === currentUser.id && "(You)"}
                    </span>
                </div>
            ))}
        </div>
    );
}
