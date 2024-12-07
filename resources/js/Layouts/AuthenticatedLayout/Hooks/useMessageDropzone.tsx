import { useDropzone } from "react-dropzone";
import { useMessage } from "@/Context/MessageContext";
const ACCEPTED_IMAGE_TYPES = {
    "image/jpeg": [".jpg", ".jpeg"],
    "image/png": [".png"],
    "image/gif": [".gif"],
    "image/webp": [".webp"],
};

const ACCEPTED_FILE_TYPES = {
    "application/pdf": [".pdf"],
    "application/msword": [".doc"],
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
        ".docx",
    ],
};
export function useMessageDropzone() {
    const { onDrop } = useMessage();

    const { getRootProps, getInputProps, isDragActive, isFileDialogActive } =
        useDropzone({
            onDrop,
            noClick: true,
            maxSize: 5242880, // 5MB
            accept: {
                ...ACCEPTED_IMAGE_TYPES,
                ...ACCEPTED_FILE_TYPES,
            },
            onDropRejected: (rejectedFiles) => {
                console.error("Files rejected:", rejectedFiles);
            },
        });

    return {
        getRootProps,
        getInputProps,
        isDragActive,
    };
}
