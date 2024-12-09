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
        accessorKey: "size",
        header: "Size",
        size: 100,
        cell: ({ row }) => (
            <span className="flex justify-center">
                {formatFileSize(row.getValue("size"))}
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

const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};
