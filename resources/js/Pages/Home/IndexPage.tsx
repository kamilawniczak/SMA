import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { useConversations } from "@/Context/ConversationsContext";
import { Conversation } from "@/types/model";
import { useEffect } from "react";

interface HomeProps {
    conversations: Conversation[];
}

export default function Home({ conversations }: HomeProps) {
    const { setConversations } = useConversations();
    console.log(conversations);

    useEffect(() => {
        setConversations([...conversations]);
    }, []);
}

Home.layout = (page: React.ReactNode) => (
    <AuthenticatedLayout children={page} title="Home" />
);
