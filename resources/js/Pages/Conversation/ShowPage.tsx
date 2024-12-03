import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import ChatArea from "../Home/partials/ChatArea";
import { Conversation } from "@/types/model";
import { useChat } from "@/Context/ChatContext";
import { useEffect } from "react";
import { usePage } from "@inertiajs/react";

interface ShowConservationProps {
    conversations: Conversation[];
}
export default function ShowConservation({
    conversations,
}: ShowConservationProps) {
    const { addConversations } = useChat();

    useEffect(() => {
        addConversations(conversations);
    }, [conversations]);

    return <ChatArea />;
}
ShowConservation.layout = (page: React.ReactNode) => (
    <AuthenticatedLayout children={page} title="Conversation" />
);
