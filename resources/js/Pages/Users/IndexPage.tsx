import { DataTable } from "@/Components/DataTable";
import AdminLayout from "@/Layouts/AdminLayout";
import { cn } from "@/lib/utils";
import { PaginatedData } from "@/types";
import { User } from "@/types/model";
import { ColumnDef } from "@tanstack/react-table";
import React, { useState } from "react";
import { userColumns } from "./constants";
import { ScrollArea } from "@/Components/ui/scroll-area";

interface UsersProps {
    users: PaginatedData<User>;
    totalPages: number;
}

export default function Users({ users }: UsersProps) {
    return (
        <div>
            <h1 className="mb-4 text-2xl font-bold">Users List</h1>
            <DataTable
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
