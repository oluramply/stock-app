"use client";

import Hidden from "./hidden";
import { cn } from "@/lib/utils";
import { Label } from "./ui/label";
import { Skeleton } from "./ui/skeleton";
import type { Option } from "./autocomplete";
import { CloseableBadge } from "./closeable-badge";
import { Check, PlusIcon } from "lucide-react";
import { Command as CommandPrimitive } from "cmdk";
import { CommandGroup, CommandItem, CommandList, CommandInput } from "./ui/command";
import { useState, useRef, useCallback, type KeyboardEvent, Fragment, useEffect } from "react";

type MultiAutoCompleteProps = {
  label?: string;
  value?: Option[];
  options: Option[];
  disabled?: boolean;
  isLoading?: boolean;
  placeholder?: string;
  emptyMessage?: string;
  onValueChange?: (value: Option[]) => void;
  /**
   * Optional callback invoked when the user explicitly chooses to create
   * a new option from their free‑text input. The callback is responsible
   * for returning the created option (and optionally updating any parent
   * state such as the options list).
   */
  onCreateOption?: (label: string) => Promise<Option> | Option;
};

export const MultiAutoComplete = ({
  label,
  value,
  options,
  disabled,
  placeholder,
  onValueChange,
  isLoading = false,
  emptyMessage = "No options",
  onCreateOption,
}: MultiAutoCompleteProps) => {
  const [isOpen, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputValue, setInputValue] = useState<string>("");
  const [selected, setSelected] = useState<Option[]>(value || []);

  useEffect(() => {
    if (!value) return;
    setSelected(value);
  }, [value]);

  // Helper to create a new option when requested by the user.
  const handleCreate = useCallback(
    async (labelToCreate: string) => {
      if (!onCreateOption) return;

      const created = await onCreateOption(labelToCreate);
      const isAlreadySelected = selected.some((opt) => opt.value === created.value);
      if (isAlreadySelected) {
        setInputValue("");
        return;
      }

      const newSelected = [...selected, created];
      setSelected(newSelected);
      onValueChange?.(newSelected);
      setInputValue("");
    },
    [onCreateOption, onValueChange, selected]
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      const input = inputRef.current;

      if (!input) return;
      if (!isOpen) setOpen(true);
      const hasInputValue = input.value !== "";
      const isEnterKey = event.key === "Enter";
      const isEscapeKey = event.key === "Escape";
      const isBackspaceKey = event.key === "Backspace";

      if (isEscapeKey) {
        input.blur();
        return;
      }

      if (isEnterKey && hasInputValue) {
        event.preventDefault();
        const trimmedValue = input.value.trim();
        if (!trimmedValue) return;

        // 1) Try to match a single existing option by label.
        const optionToSelect = options.find((option) => option.label.toLowerCase() === trimmedValue.toLowerCase());

        if (optionToSelect) {
          const isAlreadySelected = selected.some((opt) => opt.value === optionToSelect.value);
          if (isAlreadySelected) return;

          const newSelected = [...selected, optionToSelect];
          setSelected(newSelected);
          onValueChange?.(newSelected);
          setInputValue("");
          return;
        }

        // 2) If the value contains commas, try to match multiple existing options.
        const hasCommaSeparatedValues = trimmedValue.includes(",");
        if (hasCommaSeparatedValues) {
          const values = trimmedValue
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean);
          const newOptions: Option[] = [];

          values.forEach((val) => {
            const optionToAdd = options.find((opt) => opt.label.toLowerCase() === val.toLowerCase());
            if (!optionToAdd) return;

            const isOptionAlreadySelected = selected.some((opt) => opt.value === optionToAdd.value);
            const isOptionInNewOptions = newOptions.some((opt) => opt.value === optionToAdd.value);
            if (isOptionAlreadySelected || isOptionInNewOptions) return;

            newOptions.push(optionToAdd);
          });

          if (newOptions.length === 0) return;

          const newSelected = [...selected, ...newOptions];
          setSelected(newSelected);
          onValueChange?.(newSelected);
          setInputValue("");
          return;
        }

        // 3) No existing option matched and no commas – fall back to creating
        // a brand new option if the parent has provided a creator.
        if (onCreateOption) {
          void handleCreate(trimmedValue);
        }
        return;
      }

      const hasSelectedItems = selected.length > 0;
      const isBackspaceOnEmptyInput = isBackspaceKey && input.value === "";

      if (isBackspaceOnEmptyInput && hasSelectedItems) {
        const newSelected = selected.slice(0, -1);
        setSelected(newSelected);
        onValueChange?.(newSelected);
      }
    },
    [isOpen, options, onValueChange, selected, onCreateOption, handleCreate]
  );

  const handleSelectOption = useCallback(
    (selectedOption: Option) => {
      const isAlreadySelected = selected.some((opt) => opt.value === selectedOption.value);
      if (isAlreadySelected) return;

      const newSelected = [...selected, selectedOption];
      setSelected(newSelected);
      onValueChange?.(newSelected);
      setInputValue("");
    },
    [onValueChange, selected]
  );

  const handleRemoveOption = useCallback(
    (optionToRemove: Option) => {
      const newSelected = selected.filter((opt) => opt.value !== optionToRemove.value);
      setSelected(newSelected);
      onValueChange?.(newSelected);
    },
    [selected, onValueChange]
  );

  const hasLabel = !!label;
  const showLoading = isLoading;
  const hasInputValue = !!inputValue;
  const showEmptyState = !showLoading;
  const hasOptions = options.length > 0;
  const hasSelectedTags = selected.length > 0;
  const showOptionsList = !showLoading && hasOptions;

  const getIsOptionSelected = (option: Option): boolean => {
    return selected.some((opt) => opt.value === option.value);
  };

  return (
    <div className="grid w-full items-center gap-2 !capitalize">
      <Hidden display={hasLabel}>
        <Label className="text-sm font-medium" onClick={() => inputRef.current?.focus()}>
          {label}
        </Label>
      </Hidden>

      <CommandPrimitive onKeyDown={handleKeyDown}>
        <div>
          <CommandInput
            ref={inputRef}
            value={inputValue}
            disabled={disabled}
            className="!capitalize"
            placeholder={placeholder}
            onBlur={() => setOpen(false)}
            onFocus={() => setOpen(true)}
            onValueChange={showLoading ? undefined : setInputValue}
          />
        </div>

        <Hidden display={hasSelectedTags}>
          <div className="flex flex-wrap gap-2 mt-2">
            {selected.map((option) => (
              <CloseableBadge key={option.value} onClose={() => handleRemoveOption(option)}>
                {option.label}
              </CloseableBadge>
            ))}
          </div>
        </Hidden>

        <div className="relative mt-1">
          <div
            className={cn(
              "animate-in fade-in-0 zoom-in-95 absolute top-0 z-10 w-full rounded-md bg-[#1e1e1e] border border-input outline-none",
              isOpen ? "block" : "hidden"
            )}
          >
            <CommandList className="rounded-md">
              <Hidden display={showLoading}>
                <CommandPrimitive.Loading>
                  <div className="p-1">
                    <Skeleton className="h-8 w-full" />
                  </div>
                </CommandPrimitive.Loading>
              </Hidden>

              <Hidden display={showOptionsList}>
                <CommandGroup>
                  {options.map((option) => {
                    const isSelected = getIsOptionSelected(option);
                    const needsPadding = !isSelected;

                    return (
                      <CommandItem
                        key={option.value}
                        value={option.label}
                        onMouseDown={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                        }}
                        onSelect={() => handleSelectOption(option)}
                        className={cn("flex w-full items-center gap-2", needsPadding ? "pl-8" : null)}
                      >
                        <Hidden display={isSelected}>
                          <Check className="w-4" />
                        </Hidden>
                        {option.label}
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </Hidden>

              <Hidden display={showEmptyState}>
                <div className="p-1">
                  <CommandPrimitive.Empty className="hover:bg-accent hover:text-accent-foreground [&_svg:not([class*='text-'])]:text-muted-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4">
                    <Hidden display={hasInputValue}>
                      <Fragment>
                        <PlusIcon className="w-4" />
                        <button
                          type="button"
                          className="text-left flex-1"
                          onMouseDown={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            if (!onCreateOption) return;
                            void handleCreate(inputValue);
                          }}
                        >
                          Create "{inputValue}"
                        </button>
                      </Fragment>
                    </Hidden>
                    <Hidden display={!hasInputValue}>{emptyMessage}</Hidden>
                  </CommandPrimitive.Empty>
                </div>
              </Hidden>
            </CommandList>
          </div>
        </div>
      </CommandPrimitive>
    </div>
  );
};
