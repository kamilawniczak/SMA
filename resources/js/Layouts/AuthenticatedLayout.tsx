import Navbar from "@/Components/AuthenticatedLayout/Navbar";
import Sidebar from "@/Components/AuthenticatedLayout/Sidebar";
import MessageInput from "@/Components/AuthenticatedLayout/MessageInput";
import React from "react";
import { Head } from "@inertiajs/react";

const conversations = [
    {
        id: 1,
        name: "Test User",
        message: "Hi Test User",
        date: "Yesterday",
        avatar: "/placeholder.svg",
        unreadCount: 0,
        isOnline: false,
        isGroup: false,
    },
    {
        id: 2,
        name: "Jane Doe",
        message: "Hello there!",
        date: "Yesterday",
        avatar: "/placeholder.svg",
        unreadCount: 2,
        isOnline: true,
        isGroup: false,
    },
    {
        id: 3,
        name: "Ashtyn Bashirian",
        message: "Check out these photos!",
        date: "Apr 14",
        avatar: "/placeholder.svg",
        unreadCount: 0,
        isOnline: true,
        isGroup: false,
    },
    {
        id: 4,
        name: "Project Alpha Team",
        message: "Meeting at 3 PM",
        date: "Today",
        avatar: "/placeholder.svg",
        unreadCount: 5,
        isOnline: true,
        isGroup: true,
    },
    {
        id: 5,
        name: "Family Group",
        message: "Mom: Don't forget the picnic forget the",
        date: "2h ago",
        avatar: "/placeholder.svg",
        unreadCount: 1,
        isOnline: true,
        isGroup: true,
    },
    {
        id: 2,
        name: "Jane Doe",
        message: "Hello there!",
        date: "Yesterday",
        avatar: "/placeholder.svg",
        unreadCount: 2,
        isOnline: true,
        isGroup: false,
    },
    {
        id: 3,
        name: "Ashtyn Bashirian",
        message: "Check out these photos!",
        date: "Apr 14",
        avatar: "/placeholder.svg",
        unreadCount: 0,
        isOnline: true,
        isGroup: false,
    },
    {
        id: 4,
        name: "Project Alpha Team",
        message: "Meeting at 3 PM",
        date: "Today",
        avatar: "/placeholder.svg",
        unreadCount: 5,
        isOnline: true,
        isGroup: true,
    },
    {
        id: 5,
        name: "Family Group",
        message: "Mom: Don't forget the picnic forget the",
        date: "2h ago",
        avatar: "/placeholder.svg",
        unreadCount: 1,
        isOnline: true,
        isGroup: true,
    },
    {
        id: 2,
        name: "Jane Doe",
        message: "Hello there!",
        date: "Yesterday",
        avatar: "/placeholder.svg",
        unreadCount: 2,
        isOnline: true,
        isGroup: false,
    },
    {
        id: 3,
        name: "Ashtyn Bashirian",
        message: "Check out these photos!",
        date: "Apr 14",
        avatar: "/placeholder.svg",
        unreadCount: 0,
        isOnline: true,
        isGroup: false,
    },
    {
        id: 4,
        name: "Project Alpha Team",
        message: "Meeting at 3 PM",
        date: "Today",
        avatar: "/placeholder.svg",
        unreadCount: 5,
        isOnline: true,
        isGroup: true,
    },
    {
        id: 5,
        name: "Family Group",
        message: "Mom: Don't forget the picnic forget the",
        date: "2h ago",
        avatar: "/placeholder.svg",
        unreadCount: 1,
        isOnline: true,
        isGroup: true,
    },
];

export default function AuthenticatedLayout({
    children,
    title,
}: AuthenticatedLayout) {
    return (
        <>
            <Head title={title} />
            <div className="flex max-h-screen min-h-screen bg-background ">
                <Sidebar conversations={conversations} />
                <div className="flex flex-col flex-1 ">
                    <Navbar />
                    <div className="flex-1 ">{children}</div>
                    <MessageInput />
                </div>
            </div>
        </>
    );
}

interface AuthenticatedLayout {
    children: React.ReactNode;
    title: string;
}
