import { ConfirmDialog } from "@/Components/ConfirmDialog";
import TooltipWithButton from "@/Components/TooltipWithButton";
import { Separator } from "@/Components/ui/separator";
import { useChat } from "@/Context/ChatContext";
import { useInertiaRequest } from "@/Hooks/useInertiaRequest";
import { cn } from "@/lib/utils";
import { Edit2, PlusCircle, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { AddParticipantDialog } from "./AddParticipantDialog"; // Importujemy nowy komponent
import { EditGroupDialog } from "./EditGroupDialog";
import { MessageSearch } from "./MessageSearch";
import { ParticipantsList } from "./ParticipantsList";

interface ConversationControlsProps {
    isOpen: boolean;
}

export function ConversationControls({ isOpen }: ConversationControlsProps) {
    const [showParticipants, setShowParticipants] = useState(false);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

    const { currentConversation, conversations } = useChat();
    const { execute, isLoading } = useInertiaRequest({
        url: route("conversations.destroy", currentConversation.id),
        method: "delete",
        onSuccess: () => {
            conversations.remove(currentConversation.id);
        },
    });

    const currentConversationData = conversations.data.find((c) => c.id === currentConversation.id);

    const handleDelete = async () => {
        execute();
    };

    if (!currentConversationData?.id) return null;

    return (
        <>
            <div
                className={cn(
                    "absolute w-full bg-background/90 backdrop-blur-sm border-b transform transition-all duration-200 ease-in-out",
                    isOpen ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0 pointer-events-none",
                )}
            >
                <div className="px-4 py-2 overflow-hidden">
                    <div className="flex flex-wrap items-center gap-2 md:flex-nowrap">
                        <MessageSearch />
                        <Separator orientation="vertical" className="h-8" />
                        <ConfirmDialog
                            isLoading={isLoading}
                            triggerElement={<Trash2 />}
                            dialogTitle="Delete Conversation"
                            dialogDescription="Are you sure you want to delete this conversation? This action cannot be undone."
                            confirmLabel="Delete"
                            onConfirmClick={handleDelete}
                            triggerButtonProps={{
                                variant: "outline",
                                className: "text-destructive hover:text-destructive hover:bg-destructive/10 w-9",
                            }}
                        />
                        <TooltipWithButton
                            icon={<Users />}
                            tooltipContent="Show participants"
                            buttonProps={{
                                variant: showParticipants ? "default" : "outline",
                                onClick: () => setShowParticipants(!showParticipants),
                                className: "w-9",
                            }}
                        />
                        <TooltipWithButton
                            icon={<PlusCircle />}
                            tooltipContent="Add participant"
                            buttonProps={{
                                variant: "outline",
                                onClick: () => setIsAddDialogOpen(true),
                                className: "w-9",
                            }}
                        />
                        {currentConversationData.is_group && (
                            <TooltipWithButton
                                icon={<Edit2 />}
                                tooltipContent="Edit group details"
                                buttonProps={{
                                    variant: "outline",
                                    onClick: () => setIsEditDialogOpen(true),
                                    className: "w-9",
                                }}
                            />
                        )}
                    </div>

                    {showParticipants && currentConversationData && (
                        <ParticipantsList participants={currentConversationData.participants} />
                    )}
                </div>
            </div>

            <AddParticipantDialog
                isOpen={isAddDialogOpen}
                setIsOpen={setIsAddDialogOpen}
                conversation={currentConversationData}
            />

            <AddParticipantDialog
                isOpen={isAddDialogOpen}
                setIsOpen={setIsAddDialogOpen}
                conversation={currentConversationData}
            />
            {currentConversationData.is_group && (
                <>
                    <EditGroupDialog
                        isOpen={isEditDialogOpen}
                        setIsOpen={setIsEditDialogOpen}
                        conversation={currentConversationData}
                    />
                </>
            )}
        </>
    );
}
