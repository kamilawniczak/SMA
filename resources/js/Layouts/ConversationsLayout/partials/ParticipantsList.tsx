import Spinner from "@/Components/Spinner.js";
import { useChat } from "@/Context/ChatContext.js";
import { useGetConversationParticipantsQuery } from "@/store/features/chat/chatApi.js";
import { ParticipantItem } from "./ParticipantItem.tsx";

export function ParticipantsList() {
    const { currentConversation } = useChat();

    const { data, isLoading, isFetching } = useGetConversationParticipantsQuery({
        conversationId: currentConversation.id!,
    });

    const participants = data?.data || [];

    if (isLoading || isFetching) {
        return (
            <div className="flex items-center justify-center h-24 mt-3">
                <Spinner />
            </div>
        );
    }

    return (
        <div className="mt-3 overflow-y-auto max-h-safe-half scrollbar-primary">
            <div className="space-y-2 h-fit ">
                {participants.map((participant) => (
                    <ParticipantItem key={participant.id} participant={participant} />
                ))}
            </div>
        </div>
    );
}
