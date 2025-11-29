import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AutoComplete } from "@/components/autocomplete";
import { MultiAutoComplete } from "@/components/multi-autocomplete";

const AddProduct = () => (
  <div className="grid grid-cols-1 sm:grid-cols-[3fr_2fr] gap-6">
    <div>
      <div className="flex flex-col gap-5">
        <div className="grid w-full items-center gap-2">
          <Label htmlFor="name">Product Name</Label>
          <Input id="name" placeholder="Product Name" />
        </div>

        <AutoComplete label="Canonical Name" placeholder="Canonical Name" options={[]} />

        <AutoComplete label="Brand" placeholder="Brand" options={[]} />

        <MultiAutoComplete
          label="Tags"
          placeholder="Tags"
          options={[
            { label: "Milo", value: "Milo" },
            { label: "Milk", value: "Milk" },
            { label: "Beverage", value: "beverage" },
          ]}
        />

        <div className="grid w-full items-center gap-2">
          <Label htmlFor="description">Product Description</Label>
          <Textarea className="min-h-36" id="description" placeholder="Product Description" />
        </div>
      </div>
    </div>

    <div>2</div>
  </div>
);

export default AddProduct;
