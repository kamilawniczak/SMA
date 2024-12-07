import React from "react";
import Tooltip from "./Tooltip";
import { Button, ButtonProps } from "./ui/button";

export default function TooltipWithButton({
    icon,
    text,
    tooltipContent,
    buttonProps,
    className,
}: TooltipWithButtonProps) {
    return (
        <Tooltip tooltipContent={tooltipContent} className={className}>
            <Button
                size="icon"
                className="rounded-full h-9 w-9"
                {...buttonProps}
            >
                {icon}
                {text}
                <span className="sr-only">tooltipContent</span>
            </Button>
        </Tooltip>
    );
}

interface TooltipWithButtonProps {
    icon?: React.ReactNode;
    text?: string;
    tooltipContent: string;
    buttonProps?: ButtonProps;
    className?: string;
}
