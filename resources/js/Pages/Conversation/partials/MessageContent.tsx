import { useChat } from "@/Context/ChatContext";
import { cn } from "@/lib/utils";
import { FileResource } from "@/types/model";
import { Download, FileArchive, FileSpreadsheet, FileText } from "lucide-react";

export default function MessageContent({ content, files, isOwn }: MessageContentProps) {
    const {
        messages: { search: { term = "" } = {} },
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

    const isImage = (file: FileResource) => {
        return file.mime?.startsWith("image/");
    };

    const getFileIcon = (mime: string = "") => {
        if (mime.includes("pdf")) return FileText;
        if (mime.includes("word") || mime.includes("document")) return FileText;
        if (mime.includes("sheet") || mime.includes("excel") || mime.includes("csv")) return FileSpreadsheet;
        if (mime.includes("zip") || mime.includes("compressed") || mime.includes("tar")) return FileArchive;
        return File;
    };

    return (
        <div className={cn("rounded-lg p-3", isOwn ? "bg-primary text-primary-foreground" : "bg-muted")}>
            <p className="text-sm whitespace-pre-wrap">{highlightContent(content, term)}</p>
            {files && files.length > 0 && (
                <div className="flex flex-col gap-2 mt-2">
                    {files.map((file, index) => {
                        const FileTypeIcon = getFileIcon(file.mime);
                        return (
                            <div key={index}>
                                {isImage(file) ? (
                                    <img
                                        src={file.url}
                                        alt={file.name || `Attached image ${index + 1}`}
                                        className="object-cover h-auto max-w-full rounded-md"
                                    />
                                ) : (
                                    <a
                                        href={file.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={cn(
                                            "flex items-center gap-3 p-3 rounded-md transition-all group border",
                                            isOwn
                                                ? "bg-primary-foreground/10 hover:bg-primary-foreground/20 border-primary-foreground/20"
                                                : "bg-background hover:bg-background/80 border-border",
                                        )}
                                    >
                                        <div
                                            className={cn(
                                                "p-2 rounded-lg",
                                                isOwn ? "bg-primary-foreground/20" : "bg-muted",
                                            )}
                                        >
                                            <FileTypeIcon className="w-5 h-5" />
                                        </div>

                                        <div className="flex-1 min-w-0 text-left">
                                            <p className="text-sm font-medium truncate">{file.name}</p>
                                            <p
                                                className={cn(
                                                    "text-xs truncate opacity-70",
                                                    isOwn ? "text-primary-foreground/70" : "text-muted-foreground",
                                                )}
                                            >
                                                {file.mime?.split("/").pop()?.toUpperCase() || "FILE"}
                                            </p>
                                        </div>

                                        <Download
                                            className={cn(
                                                "w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity",
                                                isOwn ? "text-primary-foreground" : "text-muted-foreground",
                                            )}
                                        />
                                    </a>
                                )}
                            </div>
                        );
                    })}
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
