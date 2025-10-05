import React from "react";
import Tooltip from "./Tooltip";
import { Button, ButtonProps } from "./ui/button";
import { TooltipContent } from "./ui/tooltip";

export default function TooltipWithButton({
    icon,
    text,
    tooltipContent,
    buttonProps,
    tooltipProps,
}: TooltipWithButtonProps) {
    return (
        <Tooltip tooltipContent={tooltipContent} tooltipProps={tooltipProps}>
            <Button size="icon" className="rounded-full size-9" {...buttonProps}>
                {icon}
                {text}
                <span className="sr-only">{tooltipContent}</span>
            </Button>
        </Tooltip>
    );
}

interface TooltipWithButtonProps {
    icon?: React.ReactNode;
    text?: string;
    tooltipContent: string;
    buttonProps?: ButtonProps;
    tooltipProps?: React.ComponentProps<typeof TooltipContent>;
}
