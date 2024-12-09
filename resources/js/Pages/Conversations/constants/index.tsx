import { ColumnDef } from "@tanstack/react-table";

export const columns: ColumnDef<any>[] = [
    {
        accessorKey: "id",
        header: "ID",
        size: 70,
    },
    {
        accessorKey: "name",
        header: "Name",
        size: 200,
    },
    {
        accessorKey: "type",
        header: "Type",
        size: 120,
        cell: ({ row }) => (
            <span className="flex justify-center">{row.getValue("type")}</span>
        ),
    },
    {
        accessorKey: "created_by",
        header: "Created By",
        size: 120,
        cell: ({ row }) => (
            <span className="flex justify-center">
                {row.getValue("created_by")}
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
