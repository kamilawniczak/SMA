import { DataTable } from "@/Components/DataTable";
import AdminLayout from "@/Layouts/AdminLayout";
import { cn } from "@/lib/utils";
import { PaginatedData } from "@/types";
import { FileType, User } from "@/types/model";
import { ColumnDef } from "@tanstack/react-table";
import React, { useState } from "react";

import { ScrollArea } from "@/Components/ui/scroll-area";
import { columns } from "./constants";

export interface File {
    id: number;
    name: string;
    path: string;
    size: string;
    mime: string;
    type: FileType;
    fileable_id: number;
    fileable_type: string;
    created_at: string;
    updated_at: string;
}
interface FilesProps {
    files: PaginatedData<File>;
}

export default function Files({ files }: FilesProps) {
    return (
        <div>
            <h1 className="mb-4 text-2xl font-bold">Files List</h1>
            <DataTable
                data={files}
                columns={columns}
                itemsPerPageOptions={[10, 20, 50]}
            />
        </div>
    );
}

Files.layout = (page: React.ReactNode) => (
    <AdminLayout children={page} title="Files" />
);
