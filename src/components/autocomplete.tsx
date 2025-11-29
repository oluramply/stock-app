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
        }
      }
    },
    [isOpen, options, onValueChange]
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
    <div className="grid w-full items-center gap-2">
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
                        <span>Create "{inputValue}"</span>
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
