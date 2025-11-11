import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { Button } from "@/Components/ui/button";
import { User } from "@/types/model";
import { useForm } from "@inertiajs/react";
import { Loader2, UserPlus } from "lucide-react";

interface UserListItemProps {
    item: User;
    extraItemProps: {
        conversationId: number;
        onUserAdded: () => void;
    };
}

export function UserListItem({ item: user, extraItemProps: { conversationId, onUserAdded } }: UserListItemProps) {
    const { post, processing, errors } = useForm({
        user_id: user.id,
    });

    const handleAddUser = () => {
        if (processing) return;

        post(route("conversations.participants.store", { conversation: conversationId }), {
            onSuccess: () => onUserAdded(),
            preserveScroll: true,
        });
    };

    return (
        <div className="flex items-center justify-between p-2 rounded-lg hover:bg-muted">
            <div className="flex items-center gap-3">
                <Avatar>
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback>{user.name[0]}</AvatarFallback>
                </Avatar>
                <span className="font-medium">{user.name}</span>
            </div>
            <Button variant="ghost" size="icon" onClick={handleAddUser} disabled={processing} className="text-primary">
                {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            </Button>
            {errors.user_id && <p className="text-xs text-destructive">{errors.user_id}</p>}
        </div>
    );
}
