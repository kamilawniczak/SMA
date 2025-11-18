import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { Button } from "@/Components/ui/button";
import { useAddParticipantMutation } from "@/store/features/chat/chatApi";
import { User } from "@/types/model";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "react-toastify";

interface UserListItemProps {
    item: User;
    extraItemProps: {
        conversationId: number;
        onUserAdded: () => void;
    };
}

export function UserListItem({ item: user, extraItemProps: { conversationId, onUserAdded } }: UserListItemProps) {
    const [addParticipant, { isLoading, error }] = useAddParticipantMutation();

    const handleAddUser = () => {
        if (isLoading) return;

        addParticipant({
            conversationId: conversationId,
            userId: user.id,
        })
            .then(() => {
                onUserAdded();
                toast.success(`User ${user.name} added successfully.`);
            })
            .catch((error) => {
                toast.error(error.data?.message || "An error occurred.");
            });
    };

    return (
        <div className="flex items-center justify-between p-2 rounded-lg hover:bg-muted">
            <div className="flex items-center gap-3">
                <Avatar>
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback>{user.name[0]}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                    <span className="font-medium">{user.name}</span>
                    {error && "data" in error && (
                        <p className="text-xs text-destructive">{(error.data as any).message}</p>
                    )}
                </div>
            </div>
            <Button variant="ghost" size="icon" onClick={handleAddUser} disabled={isLoading} className="text-primary">
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            </Button>
        </div>
    );
}
