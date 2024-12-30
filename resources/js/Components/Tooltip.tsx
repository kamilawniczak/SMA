import React from "react";
import { Tooltip as ShadTooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";

interface TooltipProps {
    children: React.ReactNode;
    tooltipContent: string;
    className?: string;
    tooltipProps?: React.ComponentProps<typeof TooltipContent>;
}

export default function Tooltip({ children, tooltipContent, tooltipProps }: TooltipProps) {
    return (
        <TooltipProvider>
            <ShadTooltip>
                <TooltipTrigger asChild>{children}</TooltipTrigger>
                <TooltipContent {...tooltipProps}>{tooltipContent}</TooltipContent>
            </ShadTooltip>
        </TooltipProvider>
    );
}
