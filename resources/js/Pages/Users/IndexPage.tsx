import AdminLayout from "@/Layouts/AdminLayout";
import { PaginatedData } from "@/types";
import { UserResource } from "@/types/model";
import React from "react";
import UsersList from "./partials/IndexPage/UsersList";

interface UsersProps {
    users: PaginatedData<UserResource>;
}

export default function Users({ users }: UsersProps) {
    return (
        <div>
            <UsersList users={users} />
        </div>
    );
}

Users.layout = (page: React.ReactNode) => <AdminLayout children={page} title="Users" />;
