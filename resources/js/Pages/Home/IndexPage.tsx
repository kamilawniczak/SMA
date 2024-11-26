import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import ChatArea from "./partials/ChatArea";

export default function Home({
    conversations,
    groups,
}: {
    conversations: Conversation[];
    groups: Conversation[];
}) {
    console.log(conversations, groups);
    return null;
}

Home.layout = (page: React.ReactNode) => (
    <AuthenticatedLayout children={page} title="Home" />
);

interface Conversation {
    id: number;
    name: number;
    avatar: string | null;
    last_message: string;
    unread_count: number;
}
