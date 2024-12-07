import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import ChatArea from "./partials/ChatArea";
import { Conversation } from "@/types/model";

import { useEffect } from "react";
import { useSocket } from "@/Context/SocketContext";
import { useChat } from "@/Context/ChatContext";

interface ShowConservationProps {
    conversations: Conversation[];
    conversationId: number;
}
export default function ShowConservation({
    conversations,
    conversationId,
}: ShowConservationProps) {
    const { addConversations, setCurrentConversationId } = useChat();
    const { subscribeToConversation, unsubscribeFromConversation } =
        useSocket();

    useEffect(() => {
        setCurrentConversationId(conversationId);
        addConversations(conversations);
        subscribeToConversation();
        return () => {
            unsubscribeFromConversation();
        };
    }, [conversations, conversationId]);

    return <ChatArea />;
}
ShowConservation.layout = (page: React.ReactNode) => (
    <AuthenticatedLayout children={page} title="Conversation" />
);
