import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { useConversations } from "@/Context/ConversationsContext";
import { Conversation } from "@/types/model";
import { useEffect } from "react";

interface HomeProps {
    conversations: Conversation[];
    groups: Conversation[];
}

export default function Home({ conversations, groups }: HomeProps) {
    const { setConversations } = useConversations();

    useEffect(() => {
        setConversations([...conversations, ...groups]);
    }, []);
}

Home.layout = (page: React.ReactNode) => (
    <AuthenticatedLayout children={page} title="Home" />
);
