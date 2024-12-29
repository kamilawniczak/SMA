import Spinner from "@/Components/Spinner";
import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { Card } from "@/Components/ui/card";
import { useAxiosRequest } from "@/Hooks/useAxiosRequest";
import { UserResource } from "@/types/model";
import { router } from "@inertiajs/react";
import { MessageCircle } from "lucide-react";

interface UserCardProps {
    user: UserResource;
}

export default function UserCard({ user }: UserCardProps) {
    const { execute, isLoading } = useAxiosRequest({
        url: route("api.conversations.store"),
        method: "post",
        onSuccess: (response) => {
            router.visit(route("conversations.show", response.data.conversation.id));
        },
    });

    const handleCreateConversation = () => {
        execute({ user_id: user.id });
    };

    return (
        <Card key={user.id} className="flex items-center p-4 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800">
            <Avatar className="w-16 h-16 mr-4">
                <AvatarImage src={`https://api.dicebear.com/6.x/initials/svg?seed=${encodeURIComponent(user.name)}`} />
                <AvatarFallback>
                    {user.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                </AvatarFallback>
            </Avatar>
            <div className="flex-1">
                <h3 className="text-xl font-semibold">{user.name}</h3>
                <p className="text-sm text-zinc-500">{user.email}</p>
                <Badge variant="secondary" className="mt-1">
                    Last active: {user.last_seen}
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
