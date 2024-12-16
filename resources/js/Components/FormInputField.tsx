import {
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/Components/ui/form";
import { Input } from "@/Components/ui/input";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import React, { InputHTMLAttributes } from "react";
import { Control, FieldValues, Path } from "react-hook-form";

interface FormInputFieldProps<TFieldValues extends FieldValues> {
    control: Control<TFieldValues>;
    name: Path<TFieldValues>;
    label: string;
    placeholder?: string;
    type?: InputHTMLAttributes<HTMLInputElement>["type"];
    Icon?: LucideIcon;
    className?: string;
    inputProps?: React.ComponentProps<typeof Input>;
}

export function FormInputField<TFieldValues extends FieldValues>({
    control,
    name,
    label,
    placeholder,
    type = "text",
    Icon,
    className,
    inputProps,
}: FormInputFieldProps<TFieldValues>) {
    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => (
                <FormItem>
                    <FormLabel>{label}</FormLabel>
                    <FormControl>
                        <div className="relative">
                            {Icon && (
                                <Icon className="absolute left-3 top-2.5 h-5 w-5 text-zinc-500" />
                            )}
                            <Input
                                type={type}
                                placeholder={placeholder}
                                className={cn(
                                    "focus:border-[#00A3FF] transition-colors text-white",
                                    Icon ? "pl-10" : "",
                                    className,
                                )}
                                {...field}
                                {...inputProps}
                            />
                        </div>
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />
    );
}
