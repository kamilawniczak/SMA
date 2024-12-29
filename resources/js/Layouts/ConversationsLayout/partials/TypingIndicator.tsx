import { cn } from "@/lib/utils";

interface TypingIndicatorProps {
    className?: string;
}

export default function TypingIndicator({ className }: TypingIndicatorProps) {
    return (
        <div className={cn("flex gap-1", className)}>
            {[0.3, 0.15, 0].map((delay) => (
                <span
                    key={delay}
                    className={cn(
                        "h-2 w-2 rounded-full bg-muted-foreground animate-bounce",
                        delay > 0 && `[animation-delay:-${delay}s]`,
                    )}
                />
            ))}
        </div>
    );
}
