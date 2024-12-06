import { useDropzone } from "react-dropzone";
import { useMessage } from "@/Context/MessageContext";

export function useMessageDropzone() {
    const { onDrop } = useMessage();

    const { getRootProps, getInputProps, isDragActive, isFileDialogActive } =
        useDropzone({
            onDrop,
            noClick: true,
            maxSize: 5242880, // 5MB
        });

    return {
        getRootProps,
        getInputProps,
        isDragActive,
    };
}
