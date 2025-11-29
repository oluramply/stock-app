import Header from "@/components/product/list/header";
import DataTable from "@/components/product/list/table/data-table";
import { columns, Payment } from "@/components/product/list/table/columns";

async function getData(): Promise<Payment[]> {
  return [
    {
      amount: 100,
      id: "728ed52f",
      status: "pending",
      email: "m@example.com",
    },
  ];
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
