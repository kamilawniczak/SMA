import { DataTable } from "@/Components/DataTable";
import AdminLayout from "@/Layouts/AdminLayout";
import { User } from "@/types/model";
import { ColumnDef } from "@tanstack/react-table";
import React, { useState } from "react";

interface UsersProps {
    users: User[];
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

export default function Users({ users = [] }: UsersProps) {
    const [totalPages, setTotalPages] = useState(1);
    const [currentPage, setCurrentPage] = useState(1);
    console.log(users);

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };
    return (
        <div className="">
            <h1 className="mb-4 text-2xl font-bold">Users List</h1>

            <DataTable<User>
                data={users}
                columns={userColumns}
                totalPages={totalPages}
                currentPage={currentPage}
                onPageChange={handlePageChange}
            />
        </div>
    );
}

Users.layout = (page: React.ReactNode) => (
    <AdminLayout children={page} title="Users" />
);
