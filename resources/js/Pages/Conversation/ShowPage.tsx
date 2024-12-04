import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import ChatArea from "../Home/partials/ChatArea";
import { Conversation } from "@/types/model";

import { useEffect } from "react";
import { useSocket } from "@/Context/SocketContext";
import { useConversations } from "@/Context/ConversationContext";

interface ShowConservationProps {
    conversations: Conversation[];
    conversationId: number;
}
export default function ShowConservation({
    conversations,
    conversationId,
}: ShowConservationProps) {
    const { addConversations, setCurrentConversationId } = useConversations();
    const { subscribeToConversation, unsubscribeFromConversation } =
        useSocket();

    useEffect(() => {
        setCurrentConversationId(conversationId);
        subscribeToConversation(conversationId);
        addConversations(conversations);

        return () => {
            unsubscribeFromConversation(conversationId);
        };
    }, [conversations]);

    return <ChatArea />;
}
ShowConservation.layout = (page: React.ReactNode) => (
    <AuthenticatedLayout children={page} title="Conversation" />
);
