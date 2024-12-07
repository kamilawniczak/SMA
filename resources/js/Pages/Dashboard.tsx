import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import ChatArea from "./Conversation/partials/ChatArea";

export default function Dashboard() {
    return <ChatArea messages={[]} />;
}

Dashboard.layout = (page: React.ReactNode) => (
    <AuthenticatedLayout children={page} title="Home" />
);
