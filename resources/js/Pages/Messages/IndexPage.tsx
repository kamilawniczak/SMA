import { DataTable } from "@/Components/DataTable";
import AdminLayout from "@/Layouts/AdminLayout";
import { PaginatedData } from "@/types";
import { MessageStatus, User } from "@/types/model";
import React from "react";
import { columns } from "./constants";

export interface Message {
    id: number;
    content: string | null;
    status: MessageStatus;
    sender_id: number;
    conversation_id: number;
    deleted_at: string | null;
    created_at: string;
    updated_at: string;
}
interface MessagesProps {
    messages: PaginatedData<Message>;
}

export default function Messages({ messages }: MessagesProps) {
    return (
        <div>
            <h1 className="mb-4 text-2xl font-bold">Messages List</h1>
            <DataTable
                data={messages}
                columns={columns}
                itemsPerPageOptions={[10, 20, 50]}
            />
        </div>
    );
}

Messages.layout = (page: React.ReactNode) => (
    <AdminLayout children={page} title="Messages" />
);
