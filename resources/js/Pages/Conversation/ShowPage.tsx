import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import ChatArea from "./partials/ChatArea";

import { useChat } from "@/Context/ChatContext";
import { useEffect } from "react";

interface ShowConservationProps {
    conversationId: number;
}
export default function ShowConservation({
    conversationId,
}: ShowConservationProps) {
    const { setCurrentConversationId } = useChat();

    useEffect(() => {
        setCurrentConversationId(conversationId);
    }, [conversationId]);

    return <ChatArea />;
}
ShowConservation.layout = (page: React.ReactNode) => (
    <AuthenticatedLayout children={page} title="Conversation" />
);
