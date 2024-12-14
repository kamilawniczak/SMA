import MessageInput from "@/Layouts/AuthenticatedLayout/partials/MessageInput";
import Navbar from "@/Layouts/AuthenticatedLayout/partials/Navbar";
import Sidebar from "@/Layouts/AuthenticatedLayout/partials/Sidebar";
import { Head } from "@inertiajs/react";
import React from "react";
import ConversationTypingIndicator from "./partials/ConversationTypingIndicator";
import Dropzone from "./partials/Dropzone";
import Providers from "./partials/Providers";
import { RequestProgress } from "./partials/requestProgress";

interface AuthenticatedLayoutProps {
    children: React.ReactNode;
    title: string;
}

export default function AuthenticatedLayout({
    children,
    title,
}: AuthenticatedLayoutProps) {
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
                    <div className="relative">
                        <ConversationTypingIndicator />
                        <MessageInput />
                    </div>
                </div>
            </Dropzone>
        </Providers>
    );
}
