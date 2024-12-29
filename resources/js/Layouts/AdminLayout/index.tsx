import { ScrollArea } from "@/Components/ui/scroll-area";
import { Head } from "@inertiajs/react";
import React from "react";
import Navbar from "../ConversationsLayout/partials/Navbar";
import Sidebar from "./partials/Sidebar";

interface AdminLayoutProps {
    children: React.ReactNode;
    title: string;
}
export default function AdminLayout({ children, title }: AdminLayoutProps) {
    return (
        <>
            <Head title={title} />
            <div className="flex max-h-screen min-h-screen bg-background ">
                <Sidebar />
                <div className="flex flex-col flex-1 ">
                    <Navbar />
                    <ScrollArea>
                        <div className="p-4 ">{children}</div>
                    </ScrollArea>
                </div>
            </div>
        </>
    );
}
