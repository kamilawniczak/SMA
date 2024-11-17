import React from "react";
import { Button } from "../../../Components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function SidebarToggleButton({
    isCollapsed,
    onToggle,
}: SidebarToggleButtonProps) {
    return (
        <Button
            variant="ghost"
            size="icon"
            className="absolute z-30 border rounded-full size-8 -right-4 top-12 bg-background"
            onClick={onToggle}
        >
            {isCollapsed ? (
                <ChevronRight className="size-4" />
            ) : (
                <ChevronLeft className="size-4" />
            )}
        </Button>
    );
}

interface SidebarToggleButtonProps {
    isCollapsed: boolean;
    onToggle: () => void;
}
