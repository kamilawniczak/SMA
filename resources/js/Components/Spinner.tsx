import { cn } from "@/lib/utils";

export default function Spinner({ className }: { className?: string }) {
    return (
        <div className="flex items-center justify-center my-4">
            <div className={cn("relative size-12", className)}>
                <div
                    className="absolute inset-0 border-2 border-blue-500 rounded-xl bg-gradient-to-tr from-primary/10 to-secondary/10 animate-pulse"
                    style={{ animation: "spin 3s linear infinite, size 4s ease-in-out infinite" }}
                />

                <div
                    className="absolute border-2 rounded-xl inset-2 border-cyan-500"
                    style={{ animation: "spin 2s linear infinite reverse, size-reverse 3s ease-in-out infinite" }}
                >
                    <div className="absolute inset-0 rounded-lg bg-gradient-to-tr from-primary/20 to-secondary/20 animate-pulse" />
                </div>
            </div>
        </div>
    );
}
