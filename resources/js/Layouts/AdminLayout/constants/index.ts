import { Option } from "@/Components/DropdownMenu";
import { User } from "@/types/model";
import { Row } from "@tanstack/react-table";
import {
    Home,
    Users,
    Settings,
    LayoutDashboard,
    Trash,
    Copy,
} from "lucide-react";
import { toast } from "react-toastify";

export const sidebarItems = [
    {
        title: "Dashboard",
        icon: LayoutDashboard,
        route: "/dashboard",
    },
    {
        title: "Home",
        icon: Home,
        route: "/home",
    },
    {
        title: "Conversations",
        icon: Home,
        route: "/conversations",
    },
    {
        title: "Users",
        icon: Users,
        route: "/users",
    },
    {
        title: "Settings",
        icon: Settings,
        route: "/settings",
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
