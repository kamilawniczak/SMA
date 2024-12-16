import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/Components/ui/alert-dialog";
import { Button, ButtonProps } from "@/Components/ui/button";
import { useState } from "react";

interface ConfirmDialogProps {
    triggerButtonText: string;
    title: string;
    description: string;
    confirmButtonText: string;
    onConfirm: () => void;
    loading?: boolean;
    triggerButtonProps?: ButtonProps;
    confirmButtonProps?: ButtonProps;
}

export const ConfirmDialog = ({
    triggerButtonText,
    title,
    description,
    confirmButtonText,
    onConfirm,
    loading = false,
    triggerButtonProps,
    confirmButtonProps,
}: ConfirmDialogProps) => {
    const [open, setOpen] = useState(false);

    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger asChild>
                <Button {...triggerButtonProps} disabled={loading}>
                    {triggerButtonText}
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{title}</AlertDialogTitle>
                    <AlertDialogDescription>
                        {description}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={loading}>
                        Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction asChild>
                        <Button
                            onClick={() => {
                                onConfirm();
                                setOpen(false);
                            }}
                            disabled={loading}
                            {...confirmButtonProps}
                        >
                            {confirmButtonText}
                        </Button>
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};
