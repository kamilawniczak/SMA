import { useState } from "react";
import { cn } from "@/lib/utils";
import SidebarToggleButton from "./SidebarToggleButton";
import SidebarHeader from "./SidebarHeader";
import ConversationList from "./ConversationList";

export default function Sidebar({ conversations = [] }: SidebarProps) {
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <div
            className={cn(
                "relative flex flex-col border-r transition-all duration-300 ease-in-out ",
                isCollapsed ? "w-20" : "w-80"
            )}
        >
            <SidebarToggleButton
                isCollapsed={isCollapsed}
                onToggle={() => setIsCollapsed(!isCollapsed)}
            />
            <SidebarHeader />

            <ConversationList conversations={conversations} />
        </div>
    );
}

type Conversation = {
    id: number;
    name: string;
    message: string;
    date: string;
    avatar: string;
    unreadCount: number;
    isOnline: boolean;
    isGroup: boolean;
};

interface SidebarProps {
    conversations: Conversation[];
}
