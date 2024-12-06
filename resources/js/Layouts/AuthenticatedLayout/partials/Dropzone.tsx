import { useMessageDropzone } from "@/Layouts/AuthenticatedLayout/Hooks/useMessageDropzone";
import { cn } from "@/lib/utils";
import { Upload } from "lucide-react";

import React, { useEffect, useState } from "react";

interface DropzoneProps {
    children: React.ReactNode;
    className?: string;
}

export default function Dropzone({ children, className }: DropzoneProps) {
    const [isDragging, setIsDragging] = useState(false);
    const { getRootProps, getInputProps, isDragActive } = useMessageDropzone();

    useEffect(() => {
        if (isDragActive !== isDragging) {
            setIsDragging(isDragActive);
        }
    }, [isDragActive]);
    const rootProps = {
        ...getRootProps(),
        onDragOver: () => {
            setIsDragging(true);
        },
        onDragLeave: () => {
            setIsDragging(false);
        },
    };

    return (
        <div
            {...rootProps}
            className={cn(className, isDragging && "bg-opacity-50 relative")}
        >
            <input {...getInputProps()} />
            {isDragging && (
                <div className="fixed inset-0 z-50 rounded-lg backdrop-blur-sm bg-background/80">
                    <div className="flex flex-col items-center justify-center h-full gap-4">
                        <div className="p-4 rounded-full bg-primary/10 animate-bounce">
                            <Upload className="w-8 h-8 text-primary" />
                        </div>
                        <p className="text-xl font-medium text-primary">
                            Drop files here
                        </p>
                        <p className="text-sm text-muted-foreground">
                            Upload files by dropping them here
                        </p>
                    </div>
                </div>
            )}
            {children}
        </div>
    );
}
