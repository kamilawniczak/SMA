import { ConfirmDialog } from "@/Components/ConfirmDialog";
import TooltipWithButton from "@/Components/TooltipWithButton";
import { Input } from "@/Components/ui/input";
import { Separator } from "@/Components/ui/separator";
import { useChat } from "@/Context/ChatContext";
import { useAxiosRequest } from "@/Hooks/useAxiosRequest";
import { cn } from "@/lib/utils";
import { router } from "@inertiajs/react";
import { Search, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { ParticipantsList } from "./ParticipantsList";

interface ConversationControlsProps {
    isOpen: boolean;
}

export function ConversationControls({ isOpen }: ConversationControlsProps) {
    const [showParticipants, setShowParticipants] = useState(false);
    const { currentConversationId, conversations } = useChat();
    const { execute, isLoading } = useAxiosRequest({
        url: route("api.conversations.destroy", { conversation: currentConversationId }),
        method: "delete",
        onSuccess: () => {
            router.visit(route("conversations.index"));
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
            <div className="p-4 ">
                <div className="flex flex-wrap items-center gap-4 md:flex-nowrap">
                    <div className="relative flex-1 min-w-[200px]">
                        <Input type="text" placeholder="Search messages..." className="h-8 pl-8" />
                        <Search className="absolute transform -translate-y-1/2 size-4 left-2 top-1/2 text-muted-foreground" />
                    </div>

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
