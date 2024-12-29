import ConversationsLayout from "@/Layouts/ConversationsLayout";
import ChatArea from "./partials/ChatArea";

export default function ShowConservation() {
    return <ChatArea />;
}
ShowConservation.layout = (page: React.ReactNode) => <ConversationsLayout children={page} title="Conversation" />;
