import AdminLayout from "@/Layouts/AdminLayout";
import { PaginatedData } from "@/types";
import { UserResource } from "@/types/model";
import React from "react";
import UserListPage from "./partials/UserFilterForm";

interface UsersProps {
    users: PaginatedData<UserResource>;
}

export default function Users({ users }: UsersProps) {
    return (
        <div>
            <UserListPage users={users} />
        </div>
    );
}

Users.layout = (page: React.ReactNode) => (
    <AdminLayout children={page} title="Users" />
);
