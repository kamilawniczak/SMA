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
import { Loader } from "lucide-react";
import { ReactNode, useState } from "react";

interface ConfirmDialogProps {
    triggerElement: ReactNode;
    dialogTitle: string;
    dialogDescription: string;
    confirmLabel: string;
    onConfirmClick: () => void;
    isLoading?: boolean;
    disabled?: boolean;
    triggerButtonProps?: ButtonProps;
    confirmButtonProps?: ButtonProps;
}

export const ConfirmDialog = ({
    triggerElement,
    dialogTitle,
    dialogDescription,
    confirmLabel,
    onConfirmClick,
    isLoading = false,
    disabled = false,
    triggerButtonProps,
    confirmButtonProps,
}: ConfirmDialogProps) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
            <AlertDialogTrigger asChild>
                <Button {...triggerButtonProps} disabled={isLoading || disabled}>
                    {isLoading ? <Loader className="animate-spin " /> : triggerElement}
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{dialogTitle}</AlertDialogTitle>
                    <AlertDialogDescription>{dialogDescription}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={disabled || isLoading}>Cancel</AlertDialogCancel>
                    <AlertDialogAction asChild>
                        <Button
                            onClick={() => {
                                onConfirmClick();
                                setIsOpen(false);
                            }}
                            disabled={disabled || isLoading}
                            {...confirmButtonProps}
                        >
                            {confirmLabel}
                        </Button>
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};
