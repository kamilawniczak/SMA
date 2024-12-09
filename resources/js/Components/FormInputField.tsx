import * as React from "react";
import {
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/Components/ui/form";
import { Input } from "@/Components/ui/input";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface FormInputFieldProps {
    control: any;
    name: string;
    label: string;
    placeholder: string;
    type?: string;
    Icon?: LucideIcon;
    className?: string;
}

export function FormInputField({
    control,
    name,
    label,
    placeholder,
    type = "text",
    Icon,
    className,
}: FormInputFieldProps) {
    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => (
                <FormItem>
                    <FormLabel className="text-zinc-300">{label}</FormLabel>
                    <FormControl>
                        <div className="relative">
                            {Icon && (
                                <Icon className="absolute left-3 top-2.5 h-5 w-5 text-zinc-500" />
                            )}
                            <Input
                                type={type}
                                placeholder={placeholder}
                                className={cn(
                                    "bg-zinc-900/50 border-zinc-700 focus:border-[#00A3FF] transition-colors text-white",
                                    { "pl-10": Icon },
                                    className
                                )}
                                {...field}
                            />
                        </div>
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />
    );
}
