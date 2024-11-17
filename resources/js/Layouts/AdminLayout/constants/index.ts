import { Home, Users, Settings, LayoutDashboard } from "lucide-react";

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
