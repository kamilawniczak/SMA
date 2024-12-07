import React from "react";
import {
    Tooltip as ShadTooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "./ui/tooltip";

import { cn } from "@/lib/utils";

export default function Tooltip({
    children,
    tooltipContent,
    className,
}: TooltipProps) {
    return (
        <TooltipProvider>
            <ShadTooltip>
                <TooltipTrigger asChild>{children}</TooltipTrigger>
                <TooltipContent className={cn(className)}>
                    {tooltipContent}
                </TooltipContent>
            </ShadTooltip>
        </TooltipProvider>
    );
}
interface TooltipProps {
    children: React.ReactNode;
    tooltipContent: string;
    className?: string;
}
