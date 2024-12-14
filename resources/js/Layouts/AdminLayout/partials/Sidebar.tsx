import { Button } from "@/Components/ui/button";
import SidebarHeader from "@/Layouts/Components/SidebarHeader";
import SidebarToggleButton from "@/Layouts/Components/SidebarToggleButton";
import { cn } from "@/lib/utils";
import { Link } from "@inertiajs/react";
import { LogOut } from "lucide-react";
import { useState } from "react";
import { sidebarItems } from "../constants";
import SidebarItem from "./SidebarItem";

export default function Sidebar() {
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <div
            className={cn(
                "relative flex flex-col border-r transition-all duration-300 ease-in-out ",
                isCollapsed ? "w-20" : "w-80",
            )}
        >
            <SidebarToggleButton
                isCollapsed={isCollapsed}
                onToggle={() => setIsCollapsed(!isCollapsed)}
            />
            <SidebarHeader />

            <nav className="flex-1 px-3 my-5 overflow-hidden">
                <ul className="space-y-2">
                    {sidebarItems.map((item, index) => (
                        <li key={index}>
                            <SidebarItem data={item} />
                        </li>
                    ))}
                </ul>
            </nav>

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
