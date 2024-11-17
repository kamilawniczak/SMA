import AdminLayout from "@/Layouts/AdminLayout";
import React from "react";

interface UsersProps {
    users: any[];
}

export default function Users({ users = [] }: UsersProps) {
    return (
        <div className="">
            <h1 className="mb-4 text-2xl font-bold">Users List</h1>
        </div>
    );
}

Users.layout = (page: React.ReactNode) => (
    <AdminLayout children={page} title="Users" />
);
