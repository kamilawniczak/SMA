import { cn } from "@/lib/utils";

const DOT_DELAYS = ["0ms", "150ms", "300ms"];

interface TypingIndicatorProps {
    className?: string;
}

export default function TypingIndicator({ className }: TypingIndicatorProps) {
    return (
        <div className={cn("inline-flex items-center gap-2 rounded-2xl  px-3 py-1", className)}>
            <div className="flex items-center gap-1.5">
                {DOT_DELAYS.map((delay) => (
                    <span
                        key={delay}
                        style={{ animationDelay: delay }}
                        className="w-2 h-2 rounded-full bg-primary/70 typing-bounce"
                    />
                ))}
            </div>
        </div>
    );
}
