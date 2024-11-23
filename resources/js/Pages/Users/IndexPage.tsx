import { DataTable } from "@/Components/DataTable";
import AdminLayout from "@/Layouts/AdminLayout";
import { PaginatedData } from "@/types";
import { User } from "@/types/model";
import { ColumnDef } from "@tanstack/react-table";
import React, { useState } from "react";

interface UsersProps {
    users: PaginatedData<User>;
    totalPages: number;
}

const userColumns: ColumnDef<User>[] = [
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
];

export default function Users({ users }: UsersProps) {
    return (
        <div className="">
            <h1 className="mb-4 text-2xl font-bold">Users List</h1>

            <DataTable<User>
                data={users}
                columns={userColumns}
                itemsPerPageOptions={[10, 20, 50]}
            />
        </div>
    );
}

Users.layout = (page: React.ReactNode) => (
    <AdminLayout children={page} title="Users" />
);
