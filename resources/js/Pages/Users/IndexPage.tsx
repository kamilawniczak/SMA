import AdminLayout from "@/Layouts/AdminLayout";
import React from "react";
import UsersList from "./partials/IndexPage/UsersList";

export default function Users() {
    return (
        <div>
            <UsersList />
        </div>
    );
}

Users.layout = (page: React.ReactNode) => <AdminLayout children={page} title="Users" />;
