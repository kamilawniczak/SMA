import { Edit3, Trash2 } from "lucide-react";

interface Option {
    label: string;
    onSelect: () => void;
    icon: React.ComponentType;
}

type OptionsProps = (callbacks?: {
    onMessageEdit?: () => void;
    onMessageDelete?: () => void;
}) => Option[];

export const options: OptionsProps = (callbacks) => {
    const { onMessageEdit, onMessageDelete } = callbacks || {};

    return [
        {
            label: "Edit",
            onSelect: () => {
                onMessageEdit?.();
            },
            icon: Edit3,
        },
        {
            label: "Delete",
            onSelect: () => {
                onMessageDelete?.();
            },
            icon: Trash2,
        },
    ];
};
