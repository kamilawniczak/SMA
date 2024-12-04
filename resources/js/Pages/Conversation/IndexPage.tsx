import { useConversations } from "@/Context/ConversationContext";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Conversation } from "@/types/model";
import { useEffect } from "react";

interface HomeProps {
    conversations: Conversation[];
}

export default function ConversationPage({ conversations = [] }: HomeProps) {
    const { addConversations } = useConversations();
    useEffect(() => {
        addConversations(conversations);
    }, [conversations]);
    return null;
}

ConversationPage.layout = (page: React.ReactNode) => (
    <AuthenticatedLayout children={page} title="Home" />
);
