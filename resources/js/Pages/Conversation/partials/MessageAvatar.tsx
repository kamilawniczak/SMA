import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";

export default function MessageAvatar({ senderInitial, senderAvatar }: MessageAvatarProps) {
    return (
        <Avatar className="w-8 h-8">
            <AvatarImage src={senderAvatar} />
            <AvatarFallback>{senderInitial}</AvatarFallback>
        </Avatar>
    );
}

interface MessageAvatarProps {
    senderInitial: string;
    senderAvatar?: string;
}
