import Navbar from "@/Components/AuthenticatedLayout/Navbar";
import Sidebar from "@/Components/AuthenticatedLayout/Sidebar";
import MessageInput from "@/Pages/Home/partials/MessageInput";
import React, { useState } from "react";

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
        message: "Mom: Don't forget the picnic",
        date: "2h ago",
        avatar: "/placeholder.svg",
        unreadCount: 1,
        isOnline: true,
        isGroup: true,
    },
];

export default function AuthenticatedLayout({ children }: AuthenticatedLayout) {
    const [isCollapsed, setIsCollapsed] = React.useState(false);
    const [theme, setTheme] = useState("system");

    return (
        <div className="flex bg-background">
            <Sidebar
                isCollapsed={isCollapsed}
                setIsCollapsed={setIsCollapsed}
                conversations={conversations}
            />
            <div className={"flex-1"}>
                <Navbar isCollapsed={isCollapsed} setTheme={setTheme} />
                <div className="flex-1 h-full mx-auto">{children}</div>
                <MessageInput />
            </div>
        </div>
    );
}

interface AuthenticatedLayout {
    children: React.ReactNode;
}
