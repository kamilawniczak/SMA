import { ConfirmDialog } from "@/Components/ConfirmDialog";
import TooltipWithButton from "@/Components/TooltipWithButton";
import { Separator } from "@/Components/ui/separator";
import { useChat } from "@/Context/ChatContext";
import { useInertiaRequest } from "@/Hooks/useInertiaRequest";
import { cn } from "@/lib/utils";
import { Trash2, Users } from "lucide-react";
import { useState } from "react";
import { MessageSearch } from "./MessageSearch";
import { ParticipantsList } from "./ParticipantsList";

interface ConversationControlsProps {
    isOpen: boolean;
}

export function ConversationControls({ isOpen }: ConversationControlsProps) {
    const [showParticipants, setShowParticipants] = useState(false);
    const { currentConversationId, removeConversation, conversations } = useChat();
    const { execute, isLoading } = useInertiaRequest({
        url: route("conversations.destroy", currentConversationId),
        method: "delete",
        onSuccess: () => {
            removeConversation(currentConversationId);
        },
    });

    const currentConversation = conversations.find((c) => c.id === currentConversationId);

    const handleDelete = async () => {
        execute();
    };

    if (!currentConversationId) return null;

    return (
        <div
            className={cn(
                "absolute w-full bg-background/90 backdrop-blur-sm border-b transform transition-all duration-200 ease-in-out ",
                isOpen ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0 pointer-events-none",
            )}
        >
            <div className="px-4 py-2 overflow-hidden ">
                <div className="flex flex-wrap items-center gap-2 md:flex-nowrap">
                    <MessageSearch
                        totalMatches={10}
                        currentMatch={1}
                        onSearch={() => {}}
                        onPrevious={() => {}}
                        onNext={() => {}}
                    />

                    <Separator orientation="vertical" className="h-8 " />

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
                        tooltipProps={{
                            side: "bottom",
                            align: "center",
                            sideOffset: 10,
                        }}
                        buttonProps={{
                            variant: showParticipants ? "default" : "outline",
                            onClick: () => setShowParticipants(!showParticipants),
                            className: "w-9",
                        }}
                    />
                </div>

                {showParticipants && currentConversation && (
                    <ParticipantsList participants={currentConversation.participants} />
                )}
            </div>
        </div>
    );
}
