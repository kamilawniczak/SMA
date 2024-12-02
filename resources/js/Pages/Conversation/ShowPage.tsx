import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import ChatArea from "../Home/partials/ChatArea";
import { Conversation } from "@/types/model";

interface ShowConservationProps {
    conversations: Conversation[];
}
export default function ShowConservation({
    conversations,
}: ShowConservationProps) {
    return <ChatArea />;
}
ShowConservation.layout = (page: React.ReactNode) => (
    <AuthenticatedLayout children={page} title="Conversation" />
);
