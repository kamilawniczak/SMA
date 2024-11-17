import { useState } from "react";
import { cn } from "@/lib/utils";
import SidebarToggleButton from "./SidebarToggleButton";
import SidebarHeader from "./SidebarHeader";
import ConversationList from "./ConversationList";
import { Input } from "../../../Components/ui/input";
import { SearchIcon } from "lucide-react";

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

            <div className="p-2">
                <div className="relative">
                    <Input
                        type="text"
                        placeholder="Search conversations"
                        value={undefined}
                        onChange={() => {}}
                        className="pl-10"
                    />
                    <SearchIcon className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                </div>
            </div>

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
