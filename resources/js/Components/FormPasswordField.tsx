import { Button } from "@/Components/ui/button";
import {
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/Components/ui/form";
import { Input } from "@/Components/ui/input";
import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import * as React from "react";

interface FormPasswordFieldProps {
    control: any;
    name: string;
    label: string;
    placeholder: string;
    className?: string;
}

export function FormPasswordField({
    control,
    name,
    label,
    placeholder,
    className,
}: FormPasswordFieldProps) {
    const [showPassword, setShowPassword] = React.useState(false);

    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => (
                <FormItem>
                    <FormLabel className="text-zinc-300">{label}</FormLabel>
                    <FormControl>
                        <div className="relative">
                            <Input
                                type={showPassword ? "text" : "password"}
                                placeholder={placeholder}
                                className={cn(
                                    "pr-10 bg-zinc-900/50 border-zinc-700 focus:border-[#00A3FF] transition-colors text-white",
                                    className,
                                )}
                                {...field}
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="absolute top-0 right-0 h-full px-3 py-2 hover:bg-transparent"
                                onClick={() => setShowPassword(!showPassword)}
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
