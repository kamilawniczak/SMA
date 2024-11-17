import { cn } from "@/lib/utils";

export default function MessageContent({
    content,
    images,
    isOwn,
}: MessageContentProps) {
    return (
        <div
            className={cn(
                "rounded-lg p-3",
                isOwn ? "bg-primary text-primary-foreground" : "bg-muted"
            )}
        >
            <p className="text-sm">{content}</p>
            {images && (
                <div className="flex flex-wrap gap-2 mt-2">
                    {images.map((img, index) => (
                        <img
                            key={index}
                            src={img}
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
    images?: string[];
    isOwn: boolean;
}
