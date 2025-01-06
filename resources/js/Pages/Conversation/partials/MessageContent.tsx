import { useChat } from "@/Context/ChatContext";
import { cn } from "@/lib/utils";
import { FileResource } from "@/types/model";

export default function MessageContent({ content, files, isOwn }: MessageContentProps) {
    const {
        messages: {
            search: { term },
        },
    } = useChat();

    const highlightContent = (text: string, searchTerm: string) => {
        if (!searchTerm) return text;

        const escapedSearchTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const parts = text.split(new RegExp(`(${escapedSearchTerm})`, "gi"));

        return parts.map((part, index) =>
            part.toLowerCase() === searchTerm.toLowerCase() ? (
                <span
                    key={index}
                    className={cn(
                        isOwn ? "bg-indigo-300/50 dark:bg-indigo-500/50" : "bg-emerald-300/50 dark:bg-emerald-500/50",
                    )}
                >
                    {part}
                </span>
            ) : (
                part
            ),
        );
    };

    return (
        <div className={cn("rounded-lg p-3", isOwn ? "bg-primary text-primary-foreground" : "bg-muted")}>
            <p className="text-sm">{highlightContent(content, term)}</p>
            {files && (
                <div className="flex flex-wrap gap-2 mt-2">
                    {files.map((file, index) => (
                        <img
                            key={index}
                            src={file.url}
                            alt={`Attached image ${index + 1}`}
                            className="h-auto max-w-full rounded-md"
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

interface MessageContentProps {
    content: string;
    files?: FileResource[];
    isOwn: boolean;
}
