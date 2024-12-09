import { ColumnDef } from "@tanstack/react-table";

export const columns: ColumnDef<any>[] = [
    {
        accessorKey: "id",
        header: "ID",
        size: 70,
    },
    {
        accessorKey: "content",
        header: "Content",
        size: 300,
    },
    {
        accessorKey: "status",
        header: "Status",
        size: 100,
        cell: ({ row }) => (
            <span className="flex justify-center">
                {row.getValue("status")}
            </span>
        ),
    },
    {
        accessorKey: "sender_id",
        header: "Sender ID",
        size: 100,
        cell: ({ row }) => (
            <span className="flex justify-center">
                {row.getValue("sender_id")}
            </span>
        ),
    },
    {
        accessorKey: "created_at",
        header: "Created At",
        size: 150,
        cell: ({ row }) => (
            <span className="flex justify-center">
                {new Date(row.getValue("created_at")).toLocaleDateString()}
            </span>
        ),
    },
];
