import { cn } from "@/lib/utils";
import { FileResource } from "@/types/model";

export default function MessageContent({
    content,
    files,
    isOwn,
}: MessageContentProps) {
    return (
        <div
            className={cn(
                "rounded-lg p-3",
                isOwn ? "bg-primary text-primary-foreground" : "bg-muted",
            )}
        >
            <p className="text-sm">{content}</p>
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
