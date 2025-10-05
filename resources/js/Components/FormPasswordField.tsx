import { Button } from "@/Components/ui/button";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/Components/ui/form";
import { Input } from "@/Components/ui/input";
import { cn } from "@/lib/utils";
import { Eye, EyeOff, Lock } from "lucide-react";
import React from "react";
import { Control, FieldValues, Path } from "react-hook-form";

interface FormPasswordFieldProps<TFieldValues extends FieldValues> {
    control: Control<TFieldValues>;
    name: Path<TFieldValues>;
    label: string;
    placeholder?: string;
    className?: string;
    inputProps?: React.ComponentProps<typeof Input>;
}

export function FormPasswordField<TFieldValues extends FieldValues>({
    control,
    name,
    label,
    placeholder,
    className,
    inputProps,
}: FormPasswordFieldProps<TFieldValues>) {
    const [showPassword, setShowPassword] = React.useState(false);

    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => (
                <FormItem>
                    <FormLabel>{label}</FormLabel>
                    <FormControl>
                        <div className="relative">
                            <Lock className="absolute left-3 top-2.5 h-5 w-5 text-zinc-500" />
                            <Input
                                type={showPassword ? "text" : "password"}
                                placeholder={placeholder}
                                className={cn(
                                    "focus:border-[#00A3FF] transition-colors text-white pr-10 pl-10",
                                    className,
                                    inputProps?.className,
                                )}
                                {...field}
                                {...inputProps}
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="absolute top-0 right-0 h-full px-3 py-2 hover:bg-transparent"
                                onClick={() => setShowPassword(!showPassword)}
                                tabIndex={-1}
                            >
                                {showPassword ? (
                                    <EyeOff className="w-4 h-4 text-zinc-500" />
                                ) : (
                                    <Eye className="w-4 h-4 text-zinc-500" />
                                )}
                            </Button>
                        </div>
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />
    );
}
