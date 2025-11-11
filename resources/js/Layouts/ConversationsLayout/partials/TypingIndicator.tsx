import { cn } from "@/lib/utils";

const DOT_DELAYS = ["0ms", "150ms", "300ms"];

interface TypingIndicatorProps {
    className?: string;
}

export default function TypingIndicator({ className }: TypingIndicatorProps) {
    return (
        <div
            className={cn(
                "inline-flex items-center gap-2 rounded-2xl border border-border/60 bg-muted/70 px-3 py-1 shadow-sm backdrop-blur",
                className,
            )}
        >
            <span className="text-xs font-medium tracking-wide uppercase text-muted-foreground/80">Typing</span>
            <div className="flex items-center gap-1.5">
                {DOT_DELAYS.map((delay) => (
                    <span
                        key={delay}
                        style={{ animationDelay: delay }}
                        className="w-2 h-2 rounded-full bg-primary/70 animate-bounce"
                    />
                ))}
            </div>
        </div>
    );
}
