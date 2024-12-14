import { useMessage } from "@/Context/MessageContext";
import { cn } from "@/lib/utils";
import { Loader2, X } from "lucide-react";

export default function FilePreview({
    file,
    index,
}: {
    file: File;
    index: number;
}) {
    const { removeFile, isLoadingFiles } = useMessage();

    return (
        <div className="relative flex items-center gap-2 p-2 border rounded-md group">
            {file.type.startsWith("image/") ? (
                <div className="relative w-12 h-12">
                    <img
                        src={URL.createObjectURL(file)}
                        alt={file.name}
                        className={cn(
                            "object-cover w-12 h-12 rounded",
                            isLoadingFiles && "opacity-50",
                        )}
                    />
                    {isLoadingFiles && (
                        <Loader2 className="absolute inset-0 w-6 h-6 m-auto animate-spin" />
                    )}
                </div>
            ) : (
                <div className="relative w-12 h-12">
                    <div
                        className={cn(
                            "flex items-center justify-center w-full h-full bg-gray-100 rounded",
                            isLoadingFiles && "opacity-50",
                        )}
                    >
                        <span className="text-xs">
                            {file.name.split(".").pop()}
                        </span>
                    </div>
                    {isLoadingFiles && (
                        <Loader2 className="absolute inset-0 w-6 h-6 m-auto animate-spin" />
                    )}
                </div>
            )}

            <div className="flex-1">
                <p className="text-sm truncate">{file.name}</p>
                <p className="text-xs text-gray-500">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
            </div>

            <button
                onClick={() => removeFile(index)}
                disabled={isLoadingFiles}
                className={cn(
                    "p-1 rounded-full hover:bg-gray-700",
                    isLoadingFiles && "opacity-50 cursor-not-allowed",
                )}
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    );
}
