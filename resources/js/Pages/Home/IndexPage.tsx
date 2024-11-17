import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import ChatArea from "./partials/ChatArea";

export default function Home({ messages = [] }) {
    return <ChatArea messages={messages} />;
}

Home.layout = (page: React.ReactNode) => (
    <AuthenticatedLayout children={page} title="Home" />
);
