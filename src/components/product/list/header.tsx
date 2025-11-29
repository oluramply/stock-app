import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowDownToLineIcon, FileSpreadsheetIcon, PlusIcon } from "lucide-react";

const Header = () => (
  <div className="flex gap-2 items-center justify-end">
    <Button variant="outline">
      <ArrowDownToLineIcon /> Import
    </Button>
    <Button variant="outline">
      <FileSpreadsheetIcon /> Export
    </Button>
    <Button asChild variant="secondary">
      <Link href="/product/add">
        <PlusIcon /> Add Product
      </Link>
    </Button>
  </div>
);

export default Header;
