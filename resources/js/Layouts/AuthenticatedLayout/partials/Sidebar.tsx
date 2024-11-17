import { useState } from "react";
import { cn } from "@/lib/utils";

import ConversationList from "./ConversationList";
import { Input } from "../../../Components/ui/input";
import { LogOut, SearchIcon } from "lucide-react";
import { Button } from "@/Components/ui/button";
import { Link } from "@inertiajs/react";
import SidebarToggleButton from "@/Layouts/Components/SidebarToggleButton";
import SidebarHeader from "@/Layouts/Components/SidebarHeader";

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
            <div className="p-4 mt-auto border-t">
                <Button
                    asChild
                    variant="ghost"
                    className="justify-start w-full"
                >
                    <Link href={route("logout")} method="post">
                        <LogOut className="w-4 h-4 mr-2" />
                        {!isCollapsed && <span>Logout</span>}
                    </Link>
                </Button>
            </div>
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
