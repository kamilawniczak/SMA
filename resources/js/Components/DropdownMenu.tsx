import React from "react";
import {
    DropdownMenu as ShadDropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import { MoreVertical } from "lucide-react";

const DropdownMenu = ({ options = [], children }: DropdownMenuProps) => (
    <ShadDropdownMenu>
        <DropdownMenuTrigger asChild>
            {children || (
                <Button variant="ghost" size="icon">
                    <MoreVertical className="w-4 h-4" />
                    <span className="sr-only">More options</span>
                </Button>
            )}
        </DropdownMenuTrigger>
        <DropdownMenuContent>
            {options.map((option, index) => (
                <DropdownMenuItem key={index} onSelect={option.onSelect}>
                    {option.icon && <option.icon className="w-4 h-4 mr-2" />}
                    {option.label}
                </DropdownMenuItem>
            ))}
        </DropdownMenuContent>
    </ShadDropdownMenu>
);

export default DropdownMenu;
interface Option {
    label: React.ReactNode;
    onSelect?: () => void;
    icon?: React.ComponentType<{ className?: string }>;
}

interface DropdownMenuProps {
    options?: Option[];
    children?: React.ReactNode;
}
