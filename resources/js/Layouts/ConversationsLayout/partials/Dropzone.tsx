import { useMessage } from "@/Context/MessageContext";
import { cn } from "@/lib/utils";
import { Upload } from "lucide-react";

import React, { useEffect, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "react-toastify";

interface DropzoneProps {
    children: React.ReactNode;
    className?: string;
}

export default function Dropzone({ children, className }: DropzoneProps) {
    const [isDragging, setIsDragging] = useState(false);
    const dragLeaveTimeout = useRef<NodeJS.Timeout | null>(null);

    const { onDrop } = useMessage();

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        noClick: true,
        maxSize: 5242880, // 5MB
        accept: {
            "image/jpeg": [".jpg", ".jpeg"],
            "image/png": [".png"],
            "image/gif": [".gif"],
            "application/pdf": [".pdf"],
            "application/msword": [".doc"],
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
        },

        onDropRejected: (fileRejections) => {
            const error = fileRejections[0]?.errors[0];
            if (error?.code === "file-too-large") {
                toast.error("Each file must not exceed 5MB.");
            } else if (error?.code === "file-invalid-type") {
                toast.error("Only jpeg, png, gif, pdf, doc, docx files are allowed.");
            } else {
                toast.error(error?.message || "File upload failed");
            }
        },
    });

    useEffect(() => {
        if (isDragActive !== isDragging) {
            setIsDragging(isDragActive);
        }
    }, [isDragActive]);

    useEffect(() => {
        const abortController = new AbortController();
        const { signal } = abortController;

        const handleDragEnter = (e: DragEvent) => {
            e.preventDefault();
            e.stopPropagation();
            setIsDragging(true);
        };

        const handleDragOver = (e: DragEvent) => {
            e.preventDefault();
            e.stopPropagation();

            if (dragLeaveTimeout.current) {
                clearTimeout(dragLeaveTimeout.current);
            }

            dragLeaveTimeout.current = setTimeout(() => {
                setIsDragging(false);
            }, 150);
        };

        const handleDrop = (e: DragEvent) => {
            e.preventDefault();
            e.stopPropagation();
            if (dragLeaveTimeout.current) clearTimeout(dragLeaveTimeout.current);
            setIsDragging(false);
        };

        document.addEventListener("dragenter", handleDragEnter, { signal });
        document.addEventListener("dragover", handleDragOver, { signal });
        document.addEventListener("drop", handleDrop, { signal });

        return () => {
            abortController.abort();
            if (dragLeaveTimeout.current) {
                clearTimeout(dragLeaveTimeout.current);
            }
        };
    }, []);

    return (
        <div {...getRootProps()} className={cn(className, isDragging && "bg-opacity-50 relative")}>
            <input {...getInputProps()} />
            {isDragging && (
                <div className="fixed inset-0 z-50 rounded-lg backdrop-blur-sm bg-background/80">
                    <div className="flex flex-col items-center justify-center h-full gap-4">
                        <div className="p-4 rounded-full bg-primary/10 animate-bounce">
                            <Upload className="w-8 h-8 text-primary" />
                        </div>
                        <p className="text-xl font-medium text-primary">Drop files here</p>
                        <p className="text-sm text-muted-foreground">Upload files by dropping them here</p>
                    </div>
                </div>
            )}
            {children}
        </div>
    );
}
