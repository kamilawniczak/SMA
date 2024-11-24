import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import ChatArea from "../Home/partials/ChatArea";

export default function ShowConservation({ conversation = [] }) {
    return <ChatArea messages={conversation.messages} />;
}
ShowConservation.layout = (page: React.ReactNode) => (
    <AuthenticatedLayout children={page} title="Conversation" />
);
