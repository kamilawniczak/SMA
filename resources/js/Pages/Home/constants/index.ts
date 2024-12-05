import { router } from "@inertiajs/react";
import { Edit3, Send, Trash2 } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";

interface Option {
    label: string;
    onSelect: () => void;
    icon: React.ComponentType;
}

type OptionsProps = (
    messageId: number,
    conversationId: number | null,
    callbacks?: {
        onMessageEdit?: () => void;
        onMessageDelete?: () => void;
        onMessageForward?: () => void;
    }
) => Option[];

export const options: OptionsProps = (messageId, conversationId, callbacks) => {
    const { onMessageEdit, onMessageDelete, onMessageForward } =
        callbacks || {};

    return [
        {
            label: "Edit",
            onSelect: () => {
                if (onMessageEdit) {
                    onMessageEdit();
                } else {
                    // router.visit(
                    //     route("conversations.messages.edit", { message: messageId })
                    // );
                }
            },
            icon: Edit3,
        },
        {
            label: "Delete",
            onSelect: async () => {
                try {
                    await axios.delete(
                        route("conversations.messages.destroy", {
                            conversation: conversationId,
                            message: messageId,
                        })
                    );
                    toast.success("Message deleted successfully.");
                    if (onMessageDelete) {
                        onMessageDelete();
                    }
                } catch (error) {
                    toast.error("Failed to delete the message.");
                    console.error(error);
                }
            },
            icon: Trash2,
        },
        {
            label: "Forward",
            onSelect: () => {
                if (onMessageForward) {
                    onMessageForward();
                } else {
                    // router.visit(
                    //     route("conversations.messages.forward", { message: messageId })
                    // );
                }
            },
            icon: Send,
        },
    ];
};
