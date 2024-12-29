import ConversationsLayout from "@/Layouts/ConversationsLayout";

export default function ConversationPage() {
    return null;
}

ConversationPage.layout = (page: React.ReactNode) => <ConversationsLayout children={page} title="Home" />;
