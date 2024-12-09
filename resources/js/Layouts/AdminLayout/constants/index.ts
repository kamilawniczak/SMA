import { Option } from "@/Components/DropdownMenu";
import { Row } from "@tanstack/react-table";
import {
    Home,
    Users,
    Settings,
    LayoutDashboard,
    Trash,
    Copy,
    MessagesSquare,
    MessageSquare,
    FolderOpen,
} from "lucide-react";
import { toast } from "react-toastify";

export const sidebarItems = [
    {
        title: "Dashboard",
        icon: LayoutDashboard,
        route: route("conversations.index"),
    },
    {
        title: "Conversations",
        icon: MessagesSquare,
        route: route("conversations.index"),
    },
    {
        title: "Settings",
        icon: Settings,
        route: "/settings",
    },
    {
        title: "Users",
        icon: Users,
        route: route("users.index"),
    },
    {
        title: "Conversations",
        icon: MessagesSquare,
        route: route("conversationss.index"),
    },
    {
        title: "Messages",
        icon: MessageSquare,
        route: route("messages.index"),
    },
    {
        title: "Files",
        icon: FolderOpen,
        route: route("files.index"),
    },
];
export const usersDataTableRowMenu = (row: Row<any>): Option[] => [
    {
        type: "label",
        label: "Actions",
    },
    {
        type: "item",
        label: "Copy email",
        onSelect: () => {
            navigator.clipboard.writeText(row.original.email);
            toast.success("Email copied to clipboard");
        },
        icon: Copy,
    },
    { type: "separator" },
    {
        type: "item",
        label: "View details",
        onSelect: () => {},
        icon: Home,
    },
    {
        type: "item",
        label: "Edit",
        onSelect: () => {},
        icon: Settings,
    },
    {
        type: "item",
        label: "Delete",
        onSelect: () => {
            toast.success("User deleted");
        },
        icon: Trash,
    },
];
