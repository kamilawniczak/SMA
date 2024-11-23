import React from "react";
import {
    DropdownMenu as ShadDropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import { MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

const DropdownMenu = ({
    options = [],
    children,
    text = "Open menu",
}: DropdownMenuProps) => (
    <ShadDropdownMenu>
        <DropdownMenuTrigger asChild>
            {children || (
                <Button variant="ghost" size="icon" className="w-8 h-8 p-0">
                    <span className="sr-only">{text}</span>
                    <MoreHorizontal className="w-4 h-4" />
                </Button>
            )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
            {options.map((option, index) => {
                switch (option.type) {
                    case "label":
                        return (
                            <DropdownMenuLabel
                                key={index}
                                className={cn(option?.className)}
                            >
                                {option.label}
                            </DropdownMenuLabel>
                        );
                    case "separator":
                        return (
                            <DropdownMenuSeparator
                                key={index}
                                className={cn(option?.className)}
                            />
                        );
                    case "item":
                    default:
                        return (
                            <DropdownMenuItem
                                key={index}
                                onSelect={option.onSelect}
                                id={option.id}
                                className={cn(option?.className)}
                                disabled={option?.disabled}
                            >
                                {option.icon && (
                                    <option.icon className="w-4 h-4 mr-2" />
                                )}
                                {option.label}
                            </DropdownMenuItem>
                        );
                }
            })}
        </DropdownMenuContent>
    </ShadDropdownMenu>
);

export default DropdownMenu;

interface Option {
    id?: string;
    type?: "item" | "label" | "separator";
    label?: React.ReactNode;
    onSelect?: () => void;
    icon?: React.ComponentType<{ className?: string }>;
    className?: string;
    disabled?: boolean;
}

interface DropdownMenuProps {
    options?: Option[];
    children?: React.ReactNode;
    text?: string;
}
