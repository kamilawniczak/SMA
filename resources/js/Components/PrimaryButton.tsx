import { Button, ButtonProps } from "@/Components/ui/button";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface PrimaryButtonProps extends ButtonProps {
    isLoading?: boolean;
    loadingIndicator?: React.ReactNode;
}

export default function PrimaryButton({
    className = "",
    isLoading = false,
    loadingIndicator,
    children,
    ...props
}: PrimaryButtonProps) {
    return (
        <Button
            {...props}
            disabled={props.disabled || isLoading}
            className={cn(
                "w-full rounded-md bg-gradient-to-r from-blue-500/50 via-cyan-500/50 to-green-500/50 px-4 py-2 font-semibold text-white transition-opacity hover:opacity-90  bg-black/10 ",
                className,
            )}
        >
            {isLoading ? (
                loadingIndicator ? (
                    loadingIndicator
                ) : (
                    <Loader2 className="size-5 animate-spin" />
                )
            ) : (
                children
            )}
        </Button>
    );
}
