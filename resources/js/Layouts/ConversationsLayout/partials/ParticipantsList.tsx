import { UserResource } from "@/types/model";

import { ParticipantItem } from "./ParticipantItem.tsx";

interface ParticipantsListProps {
    participants: UserResource[];
}

export function ParticipantsList({ participants }: ParticipantsListProps) {
    return (
        <div className="mt-3 overflow-y-auto   max-h-[min(24rem,calc(50vh))] scrollbar-primary">
            <div className="space-y-2 h-fit ">
                {participants.map((participant) => (
                    <ParticipantItem key={participant.id} participant={participant} />
                ))}
            </div>
        </div>
    );
}
