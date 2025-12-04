import { ColumnDef } from "@tanstack/react-table";

// Simple view-model for the product list table.
// This keeps the table decoupled from the full database schema shape.
export type ProductRow = {
  id: number;
  name: string;
  stock: number | null;
  price: number | null;
};

export const columns: ColumnDef<ProductRow>[] = [
  { header: "Name", accessorKey: "name" },
  { header: "Stock", accessorKey: "stock" },
  { header: "Price", accessorKey: "price" },
];
