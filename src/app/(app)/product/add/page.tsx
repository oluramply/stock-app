"use client";

import { z } from "zod";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Separator } from "@/components/ui/separator";
import { useFileUpload } from "@/hooks/use-file-upload";
import { AutoComplete, type Option } from "@/components/autocomplete";
import { MultiAutoComplete } from "@/components/multi-autocomplete";
import { ImageIcon, XIcon, PlusIcon, TrashIcon } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

type Attribute = {
  id: string;
  name: string;
  value: string;
};

const packagingOptions: Option[] = [
  { label: "Box", value: "box" },
  { label: "Can", value: "can" },
  { label: "Bag", value: "bag" },
  { label: "Pack", value: "pack" },
  { label: "Unit", value: "unit" },
  { label: "Carton", value: "carton" },
  { label: "Pieces", value: "pieces" },
  { label: "Bottle", value: "bottle" },
];

const attributeSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Name is required"),
  value: z.string().min(1, "Value is required"),
});

const productFormSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  canonicalName: z.object({ label: z.string(), value: z.string() }).optional(),
  description: z.string().optional(),
  brand: z.object({ label: z.string(), value: z.string() }).optional(),
  categories: z.array(z.object({ label: z.string(), value: z.string() })),
  tags: z.array(z.object({ label: z.string(), value: z.string() })),
  packaging: z.object({ label: z.string(), value: z.string() }).optional(),
  packagingUnit: z.string().optional(),
  stockValue: z.string().optional(),
  unitPrice: z.string().optional(),
  attributes: z.array(attributeSchema),
});

type ProductFormData = z.infer<typeof productFormSchema>;

const AddProduct = () => {
  const router = useRouter();
  const maxFiles = 10;
  const maxSizeMB = 5;
  const maxSize = maxSizeMB * 1024 * 1024;

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      // Provide explicit defaults for all fields to ensure React sees
      // consistently controlled inputs and we avoid uncontrolled-to-controlled
      // warnings in the console.
      name: "",
      canonicalName: undefined,
      description: "",
      brand: undefined,
      categories: [],
      tags: [],
      packaging: undefined,
      packagingUnit: "",
      stockValue: "",
      unitPrice: "",
      attributes: [],
    },
  });

  const {
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = form;

  // Ensure we always receive an array from watch so downstream usage does not
  // accidentally treat `attributes` as undefined.
  const attributes = watch("attributes", []);

  const [
    { files, isDragging, errors: fileErrors },
    { handleDragEnter, handleDragLeave, handleDragOver, handleDrop, openFileDialog, removeFile, getInputProps },
  ] = useFileUpload({
    maxSize,
    maxFiles,
    multiple: true,
    accept: "image/svg+xml,image/png,image/jpeg,image/jpg,image/gif",
  });

  // Local state for async select options that are backed by API endpoints.
  const [brandOptions, setBrandOptions] = useState<Option[]>([]);
  const [isLoadingBrands, setIsLoadingBrands] = useState(false);

  const [canonicalOptions, setCanonicalOptions] = useState<Option[]>([]);
  const [isLoadingCanonicals, setIsLoadingCanonicals] = useState(false);

  const [categoryOptions, setCategoryOptions] = useState<Option[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);

  const [tagOptions, setTagOptions] = useState<Option[]>([]);
  const [isLoadingTags, setIsLoadingTags] = useState(false);

  // Fetch initial options for brands, canonicals, and categories on mount.
  useEffect(() => {
    // Helper to fetch and normalise options from a given endpoint.
    const fetchOptions = async (
      endpoint: string,
      setOptions: (opts: Option[]) => void,
      setLoading: (val: boolean) => void
    ) => {
      setLoading(true);
      try {
        const res = await fetch(endpoint);
        if (!res.ok) return;
        const json = await res.json();
        const items = json?.data ?? [];

        // Normalise each item to the Option shape expected by the autocomplete components.
        const opts: Option[] = items.map((item: { id: number; name: string }) => ({
          label: item.name,
          value: String(item.id),
        }));

        setOptions(opts);
      } catch (error) {
        console.error(`Failed to fetch options from ${endpoint}`, error);
      } finally {
        setLoading(false);
      }
    };

    void fetchOptions("/api/brands", setBrandOptions, setIsLoadingBrands);
    void fetchOptions("/api/canonicals", setCanonicalOptions, setIsLoadingCanonicals);
    void fetchOptions("/api/categories", setCategoryOptions, setIsLoadingCategories);
    void fetchOptions("/api/tags", setTagOptions, setIsLoadingTags);
  }, []);

  const addAttribute = () => {
    const newAttribute: Attribute = {
      id: Date.now().toString(),
      name: "",
      value: "",
    };
    setValue("attributes", [...attributes, newAttribute]);
  };

  const removeAttribute = (id: string) => {
    setValue(
      "attributes",
      attributes.filter((attr) => attr.id !== id)
    );
  };

  const onSubmit = async (data: ProductFormData) => {
    // Prepare the payload so that numeric inputs are sent as numbers to the API.
    const processedData = {
      ...data,
      packagingUnit: data.packagingUnit ? Number(data.packagingUnit) : undefined,
      stockValue: data.stockValue ? Number(data.stockValue) : undefined,
      unitPrice: data.unitPrice ? Number(data.unitPrice) : undefined,
    };

    // Call the products API to persist the product in the database.
    const response = await fetch("/api/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(processedData),
    });

    // Basic error handling and logging for now; can be replaced with toasts later.
    if (!response.ok) {
      console.error("Failed to create product", await response.json().catch(() => null));
      return;
    }

    const result = await response.json();
    console.log("Product created:", result);

    // On successful creation, refresh the page so that any server components
    // depending on product data are re-fetched. This also gives a clean state
    // for the form without requiring a full browser reload.
    router.refresh();
  };

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 sm:grid-cols-[3fr_2fr] gap-6 w-full">
          <div className="min-w-0 shrink flex flex-col gap-12">
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-5">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormLabel>Product Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Product Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="canonicalName"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormControl>
                        <AutoComplete
                          label="Canonical Name"
                          placeholder="Canonical Name"
                          options={canonicalOptions}
                          isLoading={isLoadingCanonicals}
                          value={field.value}
                          onValueChange={field.onChange}
                          // When the user creates a new canonical name, persist it via the API
                          // and return the created record as an option.
                          onCreateOption={async (label) => {
                            const response = await fetch("/api/canonicals", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ name: label }),
                            });

                            if (!response.ok) {
                              console.error("Failed to create canonical", await response.json().catch(() => null));
                              // Fall back to a client‑only option if the API fails.
                              return { label, value: label };
                            }

                            const json = await response.json();
                            const created = json?.data;
                            const option: Option = {
                              label: created.name,
                              value: String(created.id),
                            };

                            setCanonicalOptions((prev) => [...prev, option]);
                            return option;
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product Description</FormLabel>
                    <FormControl>
                      <Textarea className="min-h-36" placeholder="Product Description" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="brand"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <AutoComplete
                        label="Brand"
                        placeholder="Brand"
                        options={brandOptions}
                        isLoading={isLoadingBrands}
                        value={field.value}
                        onValueChange={field.onChange}
                        // When the user creates a new brand, persist it via the API and
                        // return the created record as an option.
                        onCreateOption={async (label) => {
                          const response = await fetch("/api/brands", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ name: label }),
                          });

                          if (!response.ok) {
                            console.error("Failed to create brand", await response.json().catch(() => null));
                            return { label, value: label };
                          }

                          const json = await response.json();
                          const created = json?.data;
                          const option: Option = {
                            label: created.name,
                            value: String(created.id),
                          };

                          setBrandOptions((prev) => [...prev, option]);
                          return option;
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="categories"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <MultiAutoComplete
                        label="Categories"
                        placeholder="Select categories"
                        options={categoryOptions}
                        isLoading={isLoadingCategories}
                        value={field.value}
                        onValueChange={field.onChange}
                        // When the user creates a new category, persist it via the API
                        // and return the created record as an option.
                        onCreateOption={async (label) => {
                          const response = await fetch("/api/categories", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ name: label }),
                          });

                          if (!response.ok) {
                            console.error("Failed to create category", await response.json().catch(() => null));
                            return { label, value: label };
                          }

                          const json = await response.json();
                          const created = json?.data;
                          const option: Option = {
                            label: created.name,
                            value: String(created.id),
                          };

                          setCategoryOptions((prev) => [...prev, option]);
                          return option;
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <MultiAutoComplete
                        label="Tags"
                        placeholder="Tags"
                        options={tagOptions}
                        isLoading={isLoadingTags}
                        value={field.value}
                        onValueChange={field.onChange}
                        // Allow users to create ad‑hoc tags on the fly. We do not persist
                        // tags via a dedicated API; instead, they are stored with the
                        // product and future requests to /api/tags will derive them.
                        onCreateOption={async (label) => {
                          const option: Option = { label, value: label };
                          setTagOptions((prev) => {
                            const exists = prev.some((t) => t.value === option.value);
                            return exists ? prev : [...prev, option];
                          });
                          return option;
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className="min-w-0 shrink-0">
            <div className="grid w-full items-center gap-2">
              <Label>Product Images</Label>

              <div className="flex flex-col gap-3 w-full">
                <div className="flex flex-wrap gap-3 pb-2 w-full">
                  {files.map((file) => (
                    <div className="relative size-32 shrink-0 rounded-md bg-accent" key={file.id}>
                      <img alt={file.file.name} className="size-full object-cover" src={file.preview} />
                      <Button
                        size="icon"
                        variant="destructive"
                        aria-label="Remove image"
                        onClick={() => removeFile(file.id)}
                        className="absolute -top-2 -right-2 size-5 rounded-full border-2 border-background bg-background shadow-sm p-0"
                      >
                        <XIcon className="size-3" />
                      </Button>
                    </div>
                  ))}
                  <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    data-dragging={isDragging || undefined}
                    onClick={files.length < maxFiles ? openFileDialog : undefined}
                    className="p-4 relative flex size-32 shrink-0 flex-col items-center justify-center rounded-md border border-dashed border-input bg-background cursor-pointer transition-colors hover:bg-accent/50"
                  >
                    <input {...getInputProps()} aria-label="Upload image file" className="sr-only" />
                    <div className="mb-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
                      <ImageIcon className="size-4 text-muted-foreground" />
                    </div>
                    <p className="text-center text-xs text-muted-foreground px-1">Add more images</p>
                    <button
                      className="mt-0.5 text-xs text-primary underline-offset-2 hover:underline"
                      onClick={(e) => {
                        e.stopPropagation();
                        openFileDialog();
                      }}
                      type="button"
                      disabled={files.length >= maxFiles}
                    >
                      Add Image
                    </button>
                  </div>
                </div>

                {fileErrors.length > 0 && (
                  <div className="flex items-center gap-1 text-destructive text-xs">
                    <span>{fileErrors[0]}</span>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            <div className="flex flex-col gap-5 mt-6">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="packaging"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <AutoComplete
                          label="Packaging"
                          placeholder="Select packaging"
                          options={packagingOptions}
                          value={field.value}
                          onValueChange={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="packagingUnit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Packaging Unit</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="Number of units" {...field} min="1" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="stockValue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Stock Value</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="Stock quantity" {...field} min="0" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="unitPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Unit Price (Package)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="Price per package" {...field} min="0" step="0.01" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Separator />

              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <Label>Attributes</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addAttribute}>
                    <PlusIcon className="size-4" />
                    Add Attribute
                  </Button>
                </div>

                {attributes.length === 0 ? (
                  <div className="text-sm text-muted-foreground py-4 text-center">
                    No attributes added. Click "Add Attribute" to add one.
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {attributes.map((attribute, index) => (
                      <div key={attribute.id} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-end">
                        <FormField
                          control={form.control}
                          name={`attributes.${index}.name`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Attribute name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`attributes.${index}.value`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Value</FormLabel>
                              <FormControl>
                                <Input placeholder="Attribute value" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          onClick={() => removeAttribute(attribute.id)}
                          aria-label="Remove attribute"
                        >
                          <TrashIcon className="size-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <Button type="submit">Submit</Button>
        </div>
      </form>
    </Form>
  );
};

export default AddProduct;
