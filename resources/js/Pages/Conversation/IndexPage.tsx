import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

export default function ConversationPage() {
    return null;
}

ConversationPage.layout = (page: React.ReactNode) => (
    <AuthenticatedLayout children={page} title="Home" />
);
