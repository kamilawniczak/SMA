import { useState } from "react";
import {
    ColumnDef,
    flexRender,
    useReactTable,
    getCoreRowModel,
    SortingState,
    ColumnFiltersState,
    VisibilityState,
    RowSelectionState,
} from "@tanstack/react-table";
import { ChevronDown, ChevronUp, MoreVertical } from "lucide-react";
import { Button } from "@/Components/ui/button";

import { Input } from "@/Components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/Components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/Components/ui/select";
import { router, usePage } from "@inertiajs/react";
import DropdownMenu from "./DropdownMenu";
import { usersDataTableRowMenu } from "@/Layouts/AdminLayout/constants";
import { PaginatedData } from "@/types";

interface DataTableProps<TData> {
    data: PaginatedData<TData>;
    columns: ColumnDef<TData, any>[];
    itemsPerPageOptions?: number[];
    url?: string;
    params?: Record<string, any>;
}

export function DataTable<TData>({
    data,
    columns,
    itemsPerPageOptions = [10, 20, 50],
    url,
    params = {},
}: DataTableProps<TData>) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
        {}
    );
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

    const { url: currentUrl } = usePage();

    const table = useReactTable({
        data: data.data,
        columns,
        manualPagination: true,
        manualSorting: true,
        manualFiltering: true,
        pageCount: data.last_page,
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
            pagination: {
                pageIndex: data.current_page - 1,
                pageSize: data.per_page,
            },
        },
        onSortingChange: handleSortingChange,
        onPaginationChange: handlePaginationChange,
        onColumnFiltersChange: handleColumnFiltersChange,
        onColumnVisibilityChange: setColumnVisibility,
        getCoreRowModel: getCoreRowModel(),
    });

    function handleParamsChange(newParams: Record<string, any>) {
        const mergedParams = { ...params, ...newParams };
        router.get(url || currentUrl, mergedParams, {
            replace: true,
            preserveState: true,
        });
    }

    function handlePageChange(page: number) {
        handleParamsChange({ page });
    }

    function handlePaginationChange(updater: any) {
        const newPageIndex =
            typeof updater === "function"
                ? updater({
                      pageIndex: data.current_page - 1,
                      pageSize: data.per_page,
                  }).pageIndex
                : updater.pageIndex;

        const page = newPageIndex + 1;
        handleParamsChange({ page });
    }

    function handleItemsPerPageChange(perPage: number) {
        handleParamsChange({ per_page: perPage, page: 1 });
    }

    function handleSortingChange(
        updater: SortingState | ((old: SortingState) => SortingState)
    ) {
        const newSorting =
            typeof updater === "function" ? updater(sorting) : updater;
        setSorting(newSorting);

        const sortParams = newSorting
            .map((sort) => {
                const direction = sort.desc ? "desc" : "asc";
                return `${sort.id}:${direction}`;
            })
            .join(",");

        handleParamsChange({ sort: sortParams, page: 1 });
    }

    function handleColumnFiltersChange(
        updater:
            | ColumnFiltersState
            | ((old: ColumnFiltersState) => ColumnFiltersState)
    ) {
        const newFilters =
            typeof updater === "function" ? updater(columnFilters) : updater;
        setColumnFilters(newFilters);

        const filterParams = newFilters.reduce((acc, filter) => {
            acc[filter.id] = filter.value;
            return acc;
        }, {} as Record<string, any>);

        handleParamsChange({ ...filterParams, page: 1 });
    }

    return (
        <div className="w-full">
            <div className="flex items-center py-4">
                <Input
                    placeholder="Search..."
                    value={
                        (columnFilters.find((f) => f.id === "global")
                            ?.value as string) || ""
                    }
                    onChange={(event) => {
                        const value = event.target.value;
                        const newFilters = [
                            ...columnFilters.filter((f) => f.id !== "global"),
                            { id: "global", value },
                        ];
                        handleColumnFiltersChange(newFilters);
                    }}
                    className="max-w-sm"
                />

                <div className="inline-flex gap-3 ml-auto">
                    <Select
                        value={data.per_page.toString()}
                        onValueChange={(value) =>
                            handleItemsPerPageChange(Number(value))
                        }
                    >
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Rows per page" />
                        </SelectTrigger>
                        <SelectContent>
                            {itemsPerPageOptions.map((option) => (
                                <SelectItem
                                    key={option}
                                    value={option.toString()}
                                >
                                    {option} per page
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <DropdownMenu
                        options={[
                            ...table.getAllLeafColumns().map((column) => ({
                                type: "checkbox" as const,
                                label:
                                    column.columnDef.header?.toString() ||
                                    column.id,
                                checked: column.getIsVisible(),
                                onCheckedChange: () =>
                                    column.toggleVisibility(),
                                className: "capitalize",
                            })),
                        ]}
                    >
                        <Button variant="outline">
                            Columns <ChevronDown className="w-4 h-4 ml-2" />
                        </Button>
                    </DropdownMenu>
                </div>
            </div>

            <div className="border rounded-md">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    const isSorted =
                                        header.column.getIsSorted();
                                    return (
                                        <TableHead
                                            key={header.id}
                                            colSpan={header.colSpan}
                                            onClick={header.column.getToggleSortingHandler()}
                                            className="cursor-pointer select-none"
                                        >
                                            {!header.isPlaceholder && (
                                                <div className="flex items-center">
                                                    {flexRender(
                                                        header.column.columnDef
                                                            .header,
                                                        header.getContext()
                                                    )}
                                                    {isSorted ? (
                                                        isSorted === "desc" ? (
                                                            <ChevronDown className="w-4 h-4 ml-2" />
                                                        ) : (
                                                            <ChevronUp className="w-4 h-4 ml-2" />
                                                        )
                                                    ) : (
                                                        <ChevronDown className="w-4 h-4 ml-2 opacity-0" />
                                                    )}
                                                </div>
                                            )}
                                        </TableHead>
                                    );
                                })}
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        ))}
                    </TableHeader>

                    <TableBody>
                        {table.getRowModel().rows.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow key={row.id}>
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext()
                                            )}
                                        </TableCell>
                                    ))}
                                    <TableCell>
                                        <DropdownMenu
                                            options={usersDataTableRowMenu(row)}
                                        >
                                            <Button
                                                variant="ghost"
                                                className="w-8 h-8 p-0"
                                            >
                                                <span className="sr-only">
                                                    Open menu
                                                </span>
                                                <MoreVertical className="w-4 h-4" />
                                            </Button>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length + 1}
                                    className="h-24 text-center"
                                >
                                    No results.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <div className="flex items-center justify-between py-4">
                <div className="text-sm text-muted-foreground">
                    Showing <span className="font-semibold">{data.from}</span>{" "}
                    to <span className="font-semibold">{data.to}</span> of{" "}
                    <span className="font-semibold">{data.total}</span> rows.
                </div>

                <div className="space-x-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(data.current_page - 1)}
                        disabled={data.current_page <= 1}
                    >
                        Previous
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(data.current_page + 1)}
                        disabled={data.current_page >= data.last_page}
                    >
                        Next
                    </Button>
                </div>
            </div>
        </div>
    );
}
