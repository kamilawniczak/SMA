import { DataTable } from "@/Components/DataTable";
import AdminLayout from "@/Layouts/AdminLayout";
import { cn } from "@/lib/utils";
import { PaginatedData } from "@/types";
import { User } from "@/types/model";
import { ColumnDef } from "@tanstack/react-table";
import React, { useState } from "react";
import { columns } from "./constants";
import { ScrollArea } from "@/Components/ui/scroll-area";

export interface Conversation {
    id: number;
    type: "one-to-one" | "one-to-many";
    name: string | null;
    description: string | null;
    avatar: string | null;
    created_by: number | null;
    created_at: string;
    updated_at: string;
}
interface ConversationsProps {
    conversations: PaginatedData<Conversation>;
}

export default function Conversations({ conversations }: ConversationsProps) {
    return (
        <div>
            <h1 className="mb-4 text-2xl font-bold">Conversations List</h1>
            <DataTable
                data={conversations}
                columns={columns}
                itemsPerPageOptions={[10, 20, 50]}
            />
        </div>
    );
}

Conversations.layout = (page: React.ReactNode) => (
    <AdminLayout children={page} title="Conversations" />
);
