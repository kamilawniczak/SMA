import { Option } from "@/Components/DropdownMenu";
import { Row } from "@tanstack/react-table";
import {
    Copy,
    FolderOpen,
    Home,
    MessageSquare,
    MessagesSquare,
    Settings,
    Trash,
    UserRoundPen,
    Users,
} from "lucide-react";
import { ComponentType, SVGProps } from "react";
import { toast } from "react-toastify";

type SidebarItem = {
    type: "item" | "separator";
    title: string;
    icon: ComponentType<SVGProps<SVGSVGElement>>;
    route: string;
};

export const sidebarItems = [
    {
        type: "item",
        title: "Conversations",
        icon: MessagesSquare,
        route: route("conversations.index"),
    },
    {
        type: "item",
        title: "Profile",
        icon: UserRoundPen,
        route: route("profile.edit", 1),
    },
    {
        type: "item",
        title: "Users",
        icon: Users,
        route: route("users.index"),
    },
    {
        type: "separator",
    },
    {
        type: "item",
        title: "Manage Users",
        icon: Users,
        route: route("admin.users.index"),
    },
    {
        type: "item",
        title: "Conversations",
        icon: MessagesSquare,
        route: route("admin.conversations.index"),
    },
    {
        type: "item",
        title: "Messages",
        icon: MessageSquare,
        route: route("admin.messages.index"),
    },
    {
        type: "item",
        title: "Files",
        icon: FolderOpen,
        route: route("admin.files.index"),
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
