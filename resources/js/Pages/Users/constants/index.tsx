import DropdownMenu from "@/Components/DropdownMenu";
import { Button } from "@/Components/ui/button";
import { usersDataTableRowMenu } from "@/Layouts/AdminLayout/constants";
import { cn } from "@/lib/utils";
import { User } from "@/types/model";
import { ColumnDef } from "@tanstack/react-table";
import { MoreVertical } from "lucide-react";

const roleClasses: { [key: string]: string } = {
    admin: "bg-red-600 text-white dark:bg-red-500",
    user: "bg-green-600 text-white dark:bg-green-500",
    moderator: "bg-yellow-500 text-black dark:bg-yellow-400",
    guest: "bg-gray-500 text-white dark:bg-gray-400",
};

function getClassForRole(role: string): string {
    return (
        roleClasses?.[role.toLowerCase()] ||
        "bg-blue-600 text-white dark:bg-blue-500"
    );
}

export const userColumns: ColumnDef<User>[] = [
    {
        accessorKey: "id",
        header: "ID",
    },
    {
        accessorKey: "name",
        header: "Name",
    },
    {
        accessorKey: "surname",
        header: "Surname",
    },
    {
        accessorKey: "email",
        header: "Email",
    },
    {
        accessorKey: "phone",
        header: "Phone",
    },
    {
        accessorKey: "role",
        header: "Role",
        cell: ({ row }) => {
            const role = row.getValue<string>("role");
            const roleClass = getClassForRole(role);
            return (
                <span
                    className={cn(
                        "inline-block w-full px-2 py-1 text-sm font-medium text-center capitalize rounded-full",
                        roleClass
                    )}
                >
                    {role}
                </span>
            );
        },
    },
    {
        accessorKey: "created_at",
        header: "Created At",
        cell: ({ row }) => (
            <span>
                {new Date(row.getValue("created_at")).toLocaleDateString()}
            </span>
        ),
    },
    {
        accessorKey: "Actions",
        header: "Actions",

        cell: ({ row }) => (
            <DropdownMenu options={usersDataTableRowMenu(row)}>
                <Button variant="ghost" className="w-8 h-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreVertical className="w-4 h-4" />
                </Button>
            </DropdownMenu>
        ),
    },
];
