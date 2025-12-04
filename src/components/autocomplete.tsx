"use client";

import Hidden from "./hidden";
import { cn } from "@/lib/utils";
import { Label } from "./ui/label";
import { Skeleton } from "./ui/skeleton";
import { Check, PlusIcon } from "lucide-react";
import { Command as CommandPrimitive } from "cmdk";
import { CommandGroup, CommandItem, CommandList, CommandInput } from "./ui/command";
import { useState, useRef, useCallback, type KeyboardEvent, Fragment, useEffect } from "react";

export type Option = Record<"value" | "label", string> & Record<string, string>;

type AutoCompleteProps = {
  label?: string;
  value?: Option;
  options: Option[];
  disabled?: boolean;
  isLoading?: boolean;
  placeholder?: string;
  emptyMessage?: string;
  onValueChange?: (value: Option) => void;
  /**
   * Optional callback invoked when the user explicitly chooses to create
   * a new option (e.g. pressing Enter on a non‑existing value or clicking "Create").
   * The callback is responsible for returning the created option (and optionally
   * updating any parent state such as the options list).
   */
  onCreateOption?: (label: string) => Promise<Option> | Option;
};

export const AutoComplete = ({
  label,
  value,
  options,
  disabled,
  placeholder,
  onValueChange,
  isLoading = false,
  emptyMessage = "No options",
  onCreateOption,
}: AutoCompleteProps) => {
  const [isOpen, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputValue, setInputValue] = useState<string>("");
  const [selected, setSelected] = useState<Option | undefined>(value);

  useEffect(() => {
    if (!value) return;
    setSelected(value);
    setInputValue(value.label);
  }, [value]);

  // Helper to create a new option when requested by the user.
  const handleCreate = useCallback(
    async (labelToCreate: string) => {
      if (!onCreateOption) return;

      const created = await onCreateOption(labelToCreate);
      setSelected(created);
      setInputValue(created.label);
      onValueChange?.(created);

      // Blur the input once we have created and selected the new option.
      setTimeout(() => {
        inputRef?.current?.blur();
      }, 0);
    },
    [onCreateOption, onValueChange]
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      const input = inputRef.current;

      if (!input) return;
      if (!isOpen) setOpen(true);
      const hasInputValue = input.value !== "";
      const isEnterKey = event.key === "Enter";
      const isEscapeKey = event.key === "Escape";

      if (isEscapeKey) {
        input.blur();
        return;
      }

      if (isEnterKey && hasInputValue) {
        const optionToSelect = options.find((option) => option.label === input.value);
        if (optionToSelect) {
          setSelected(optionToSelect);
          onValueChange?.(optionToSelect);
          return;
        }

        // If the user presses Enter with a non‑existing value and creation
        // is supported, delegate to the onCreateOption callback.
        if (onCreateOption) {
          event.preventDefault();
          void handleCreate(input.value);
        }
      }
    },
    [isOpen, options, onValueChange, onCreateOption, handleCreate]
  );

  const handleBlur = useCallback(() => {
    setOpen(false);
    if (selected) setInputValue(selected.label);
  }, [selected]);

  const handleSelectOption = useCallback(
    (selectedOption: Option) => {
      setInputValue(selectedOption.label);
      setSelected(selectedOption);
      onValueChange?.(selectedOption);
      setTimeout(() => {
        inputRef?.current?.blur();
      }, 0);
    },
    [onValueChange]
  );

  const hasLabel = !!label;
  const showLoading = isLoading;
  const hasInputValue = !!inputValue;
  const showEmptyState = !showLoading;
  const hasOptions = options.length > 0;
  const showOptionsList = !showLoading && hasOptions;

  const getIsOptionSelected = (option: Option): boolean => {
    if (!selected) return false;
    return selected.value === option.value;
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
            onBlur={handleBlur}
            disabled={disabled}
            className="!capitalize"
            placeholder={placeholder}
            onFocus={() => setOpen(true)}
            onValueChange={showLoading ? undefined : setInputValue}
          />
        </div>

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
                        className={cn("flex w-full items-center gap-2 !capitalize", needsPadding ? "pl-8" : null)}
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
                          // Use mousedown to prevent the input from blurring
                          // before we can trigger creation.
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
