import { useMessage } from "@/Context/MessageContext";

export function UploadProgress() {
    const { uploadProgress } = useMessage();

    if (uploadProgress === 0) return null;

    return (
        <div className="absolute top-0 left-0 w-full h-1 bg-gray-100/50">
            <div
                className="h-full transition-all duration-300 ease-in-out bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
                style={{ width: `${uploadProgress}%` }}
            />
        </div>
    );
}
