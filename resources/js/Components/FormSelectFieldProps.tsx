import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/Components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/Components/ui/select";
import React from "react";
import { Control, FieldValues, Path } from "react-hook-form";

interface SelectOption {
    value: string;
    label: string;
}

interface FormSelectFieldProps<TFieldValues extends FieldValues> {
    control: Control<TFieldValues>;
    name: Path<TFieldValues>;
    label: string;
    placeholder?: string;
    options: SelectOption[];
    className?: string;
    selectProps?: React.ComponentProps<typeof Select>;
}

export function FormSelectField<TFieldValues extends FieldValues>({
    control,
    name,
    label,
    placeholder,
    options,
    className,
    selectProps,
}: FormSelectFieldProps<TFieldValues>) {
    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => (
                <FormItem className={className}>
                    <FormLabel>{label}</FormLabel>
                    <FormControl>
                        <Select onValueChange={field.onChange} value={field.value} {...selectProps}>
                            <SelectTrigger className="focus:border-[#00A3FF] transition-colors">
                                <SelectValue placeholder={placeholder} />
                            </SelectTrigger>
                            <SelectContent>
                                {options.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />
    );
}
