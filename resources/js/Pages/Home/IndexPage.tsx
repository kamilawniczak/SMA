import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";

import { Conversation } from "@/types/model";

interface HomeProps {
    conversations: Conversation[];
}

export default function Home({ conversations = [] }: HomeProps) {}

Home.layout = (page: React.ReactNode) => (
    <AuthenticatedLayout children={page} title="Home" />
);
