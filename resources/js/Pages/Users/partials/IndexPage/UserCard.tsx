import Spinner from "@/Components/Spinner";
import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { Card } from "@/Components/ui/card";
import { useInertiaRequest } from "@/Hooks/useInertiaRequest";
import { chatApi } from "@/store/features/chat/chatApi";
import { useAppDispatch } from "@/store/hooks";
import { UserResource } from "@/types/model";
import { MessageCircle } from "lucide-react";

interface UserCardProps {
    item: UserResource;
}

export default function UserCard({ item: user }: UserCardProps) {
    const dispatch = useAppDispatch();
    const { execute, isLoading } = useInertiaRequest({
        url: route("conversations.store"),
        method: "post",
        onSuccess: () => {
            dispatch(chatApi.util.invalidateTags(["Conversations", "ConversationIDs"]));
        },
    });

    const handleCreateConversation = () => {
        execute({ user_id: user.id });
    };

    return (
        <Card key={user.id} className="flex items-center p-4 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800">
            <Avatar className="w-16 h-16 mr-4">
                <AvatarImage src={user.avatar} />
                <AvatarFallback>{user.name}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
                <h3 className="text-xl font-semibold">{user.name}</h3>
                <p className="text-sm text-zinc-500">{user.email}</p>
                <Badge variant="secondary" className="mt-1">
                    Last active: {user.last_seen_formatted}
                </Badge>
            </div>
            <Button
                variant="outline"
                size="lg"
                className="ml-4"
                onClick={handleCreateConversation}
                disabled={isLoading}
            >
                {isLoading ? <Spinner className="w-4 h-4 mr-2" /> : <MessageCircle className="w-5 h-5 mr-2" />}
                Message
            </Button>
        </Card>
    );
}
