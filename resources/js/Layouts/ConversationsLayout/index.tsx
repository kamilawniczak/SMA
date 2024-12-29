import Navbar from "@/Layouts/ConversationsLayout/partials/Navbar";
import Sidebar from "@/Layouts/ConversationsLayout/partials/Sidebar";
import { Head } from "@inertiajs/react";
import React from "react";
import ConversationInterface from "./partials/ConversationInterface";
import Dropzone from "./partials/Dropzone";
import Providers from "./partials/Providers";
import { RequestProgress } from "./partials/requestProgress";

interface AuthenticatedLayoutProps {
    children: React.ReactNode;
    title: string;
}

export default function ConversationsLayout({ children, title }: AuthenticatedLayoutProps) {
    // const { currentConversationId } = useChat();
    return (
        <Providers>
            <Head title={title} />
            <Dropzone className="flex max-h-screen min-h-screen bg-background">
                <Sidebar />
                <div className="flex flex-col flex-1 ">
                    <Navbar />
                    <div className="relative">
                        <RequestProgress />
                    </div>

                    {children}
                    <ConversationInterface />
                </div>
            </Dropzone>
        </Providers>
    );
}
