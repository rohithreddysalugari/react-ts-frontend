import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    flexRender,
    getCoreRowModel,
    useReactTable
} from "@tanstack/react-table";

type DataTableProps = {
  columns:any[];
  data: any;
  emptyMessage?: string;
  onRowClick?: (row: any) => void;
  getRowClassName?: (row: any) => string;
  renderExpandedRow?: (row: any) => React.ReactNode;
  isRowExpanded?: (row: any) => boolean;
}

export const DataTable:React.FC<DataTableProps> = ({
  columns,
  data,
  emptyMessage = "No results found.",
  onRowClick,
  getRowClassName,
  renderExpandedRow,
  isRowExpanded,
}) => {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="overflow-x-auto rounded-md border">
      <Table>
        <TableHeader className="bg-muted/50">
          {table.getHeaderGroups().map((headerGroup:any) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header:any) => (
                <TableHead key={header.id} className="whitespace-nowrap">
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row:any) => {
              const expanded = isRowExpanded?.(row.original) ?? false;
              return (
                <>
                  <TableRow
                    key={row.id}
                    onClick={() => onRowClick?.(row.original)}
                    className={`${onRowClick ? "cursor-pointer" : ""} ${
                      getRowClassName?.(row.original) ?? ""
                    }`}
                  >
                    {row.getVisibleCells().map((cell:any) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                  {expanded && renderExpandedRow && (
                    <TableRow key={`${row.id}-expanded`} className="bg-muted/20">
                      <TableCell colSpan={columns.length} className="p-0">
                        {renderExpandedRow(row.original)}
                      </TableCell>
                    </TableRow>
                  )}
                </>
              );
            })
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-24 text-center text-muted-foreground"
              >
                {emptyMessage}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}