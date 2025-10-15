"use client";

import * as React from "react";
import {
    ColumnDef,
    ColumnFiltersState,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    SortingState,
    useReactTable,
    VisibilityState,
} from "@tanstack/react-table";
import { ArrowUpDown, ChevronDown, MoreHorizontal, QrCode, Store, Power, Trash } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { Device } from "@/lib/api";
import { useDevices } from "@/contexts/DevicesContext";

export function DevicesTable() {
    const { devices, loading, error, setRetail, setScanner, setInactive, deleteDevice } = useDevices();

    const [sorting, setSorting] = React.useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
    const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
    const [rowSelection, setRowSelection] = React.useState({});

    const columns: ColumnDef<Device>[] = React.useMemo(
        () => [
            {
                id: "select",
                header: ({ table }) => (
                    <Checkbox
                        checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
                        onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
                        aria-label="Select all"
                    />
                ),
                cell: ({ row }) => <Checkbox checked={row.getIsSelected()} onCheckedChange={(v) => row.toggleSelected(!!v)} aria-label="Select row" />,
                enableSorting: false,
                enableHiding: false,
                size: 32,
            },
            {
                accessorKey: "deviceId",
                header: ({ column }) => (
                    <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
                        Device ID <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                ),
                cell: ({ row }) => <div className="font-medium">{row.getValue("deviceId")}</div>,
            },
            {
                accessorKey: "deviceModel",
                header: ({ column }) => (
                    <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
                        Model <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                ),
                cell: ({ row }) => <div>{row.getValue("deviceModel")}</div>,
            },
            {
                accessorKey: "status",
                header: "Status",
                cell: ({ row }) => {
                    const s = row.getValue("status") as Device["status"];
                    const badge = s === "RETAIL" ? "bg-blue-100 text-blue-700" : s === "SCANNER" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-700";
                    return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs ${badge}`}>{s}</span>;
                },
            },
            {
                id: "actions",
                enableHiding: false,
                cell: ({ row }) => {
                    const device = row.original;

                    const onRetail = async () => {
                        try {
                            await setRetail(device.id);
                        } catch {
                            alert("Failed to set Retail");
                        }
                    };

                    const onScanner = async () => {
                        try {
                            await setScanner(device.id);
                        } catch {
                            alert("Failed to set Scanner");
                        }
                    };

                    const onInactive = async () => {
                        try {
                            await setInactive(device.id);
                        } catch {
                            alert("Failed to set Inactive");
                        }
                    };

                    const onDelete = async () => {
                        if (!confirm(`Are you sure you want to delete device ${device.deviceId}?`)) return;
                        try {
                            await deleteDevice(device.id);
                        } catch {
                            alert("Failed to delete device");
                        }
                    };

                    return (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                    <span className="sr-only">Open menu</span>
                                    <MoreHorizontal />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>

                                <DropdownMenuItem onClick={onRetail}>
                                    <Store className="mr-2 h-4 w-4" /> Set Retail
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={onScanner}>
                                    <QrCode className="mr-2 h-4 w-4" /> Set Scanner
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={onInactive}>
                                    <Power className="mr-2 h-4 w-4" /> Set Inactive
                                </DropdownMenuItem>

                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => window.open(`/devices/${device.id}`, "_blank", "noopener,noreferrer")}>Open Device</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => navigator.clipboard.writeText(String(device.id))}>Copy DB ID</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => navigator.clipboard.writeText(device.deviceId)}>Copy Device ID</DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="text-rose-600" onClick={onDelete}>
                                    <Trash className="mr-2 h-4 w-4" /> Delete
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    );
                },
            },
        ],
        [setRetail, setScanner, setInactive, deleteDevice]
    );

    const table = useReactTable({
        data: devices,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        state: { sorting, columnFilters, columnVisibility, rowSelection },
    });

    return (
        <div className="w-full">
            <div className="flex items-center py-4 gap-2">
                <Input
                    placeholder="Filter by deviceId…"
                    value={(table.getColumn("deviceId")?.getFilterValue() as string) ?? ""}
                    onChange={(e) => table.getColumn("deviceId")?.setFilterValue(e.target.value)}
                    className="max-w-sm"
                />
                <Input
                    placeholder="Filter by model…"
                    value={(table.getColumn("deviceModel")?.getFilterValue() as string) ?? ""}
                    onChange={(e) => table.getColumn("deviceModel")?.setFilterValue(e.target.value)}
                    className="max-w-sm"
                />
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="ml-auto">
                            Columns <ChevronDown className="ml-2 h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        {table
                            .getAllColumns()
                            .filter((c) => c.getCanHide())
                            .map((column) => (
                                <DropdownMenuCheckboxItem key={column.id} className="capitalize" checked={column.getIsVisible()} onCheckedChange={(v) => column.toggleVisibility(!!v)}>
                                    {column.id}
                                </DropdownMenuCheckboxItem>
                            ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <div className="overflow-hidden rounded-md border">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((hg) => (
                            <TableRow key={hg.id}>
                                {hg.headers.map((h) => (
                                    <TableHead key={h.id}>{h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}</TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="text-center">
                                    Loading…
                                </TableCell>
                            </TableRow>
                        ) : error ? (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="text-rose-600 text-center">
                                    Error: {error}
                                </TableCell>
                            </TableRow>
                        ) : table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-24 text-center">
                                    No results.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <div className="flex items-center justify-end space-x-2 py-4">
                <div className="text-muted-foreground flex-1 text-sm">
                    {table.getFilteredSelectedRowModel().rows.length} of {table.getFilteredRowModel().rows.length} row(s) selected.
                </div>
                <div className="space-x-2">
                    <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
                        Previous
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
                        Next
                    </Button>
                </div>
            </div>
        </div>
    );
}
