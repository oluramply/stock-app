import Header from "@/components/product/list/header";
import DataTable from "@/components/product/list/table/data-table";
import { columns, ProductRow } from "@/components/product/list/table/columns";
import { db } from "@/lib/server/db/drizzle";
import { Product } from "@/lib/server/db/schema";

// Fetch all products from the database (unpaginated) and map them
// into a lightweight view-model used by the table component.
async function getData(): Promise<ProductRow[]> {
  const products = await db.query.Product.findMany();

  return products.map((product: typeof Product.$inferSelect) => ({
    id: product.id,
    name: product.name,
    stock: product.stock,
    price: product.price,
  }));
}

const Products = async () => {
  const data = await getData();

  return (
    <div className="flex flex-col gap-4">
      <Header />
      <DataTable data={data} columns={columns} />
    </div>
  );
};

export default Products;
