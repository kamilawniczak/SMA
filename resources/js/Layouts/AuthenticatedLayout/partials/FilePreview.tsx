import { useMessage } from "@/Context/MessageContext";
import { X } from "lucide-react";

export default function FilePreview({
    file,
    index,
}: {
    file: File;
    index: number;
}) {
    const { removeFile } = useMessage();

    return (
        <div className="relative flex items-center gap-2 p-2 border rounded-md group">
            {file.type.startsWith("image/") ? (
                <img
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                    className="object-cover w-12 h-12 rounded"
                />
            ) : (
                <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded">
                    <span className="text-xs">
                        {file.name.split(".").pop()}
                    </span>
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
                className="p-1 rounded-full hover:bg-gray-700"
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    );
}
