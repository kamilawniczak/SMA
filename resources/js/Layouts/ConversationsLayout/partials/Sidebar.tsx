import { cn } from "@/lib/utils";
import { useMemo, useState } from "react";

import ListRtk from "@/Components/ListRtk";
import { Button } from "@/Components/ui/button";
import SidebarHeader from "@/Layouts/Components/SidebarHeader";
import SidebarToggleButton from "@/Layouts/Components/SidebarToggleButton";
import { debounce } from "@/lib/debounce";
import { useGetConversationsInfiniteQuery } from "@/store/features/chat/chatApi";
import { Link } from "@inertiajs/react";
import { LogOut, SearchIcon } from "lucide-react";
import { Input } from "../../../Components/ui/input";
import ConversationItem from "./ConversationItem";

export default function Sidebar() {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");

    const debouncedFetch = useMemo(
        () =>
            debounce((term: string) => {
                setSearchTerm(term);
            }, 300),
        [],
    );

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        debouncedFetch(e.target.value);
    };

    return (
        <div
            className={cn(
                "relative flex flex-col border-r transition-all duration-300 ease-in-out ",
                isCollapsed ? "w-20" : "w-80",
            )}
        >
            <SidebarToggleButton isCollapsed={isCollapsed} onToggle={() => setIsCollapsed(!isCollapsed)} />
            <SidebarHeader />

            <div className="p-2 px-4">
                <div className="relative">
                    <Input
                        type="text"
                        placeholder="Search conversations"
                        value={undefined}
                        onChange={handleSearch}
                        className="pl-10"
                    />
                    <SearchIcon className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                </div>
            </div>
            <ListRtk
                rtkQuery={useGetConversationsInfiniteQuery}
                item={ConversationItem}
                dataKey={"data"}
                provideTag={"Conversations"}
                height="h-full"
                paramsRtkQuery={{
                    name: searchTerm,
                }}
                scrollableTarget="conversation-list"
            />
            <div className="p-4 mt-auto border-t">
                <Button asChild variant="ghost" className="justify-start w-full">
                    <Link href={route("logout")} method="post">
                        <LogOut className="w-4 h-4 mr-2" />
                        {!isCollapsed && <span>Logout</span>}
                    </Link>
                </Button>
            </div>
        </div>
    );
}
