import AdminLayout from "@/Layouts/AdminLayout";
import React from "react";

export default function Dashboard() {
    return <div>Dashboard</div>;
}

Dashboard.layout = (page: React.ReactNode) => (
    <AdminLayout title="Dashboard">{page}</AdminLayout>
);
