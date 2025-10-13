import { router } from "@inertiajs/react";

export const userSectionDropdownOptions = (userId: number) => [
    {
        label: "Profile",
        onSelect: () => router.visit(route("users.edit", userId)),
    },
    {
        label: "Settings",
        onSelect: () => router.visit(route("users.index")),
    },
    {
        label: "Logout",
        onSelect: () => router.post(route("logout")),
    },
];
