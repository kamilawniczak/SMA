import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";

export default function MessageAvatar({ senderInitial }: MessageAvatarProps) {
    return (
        <Avatar className="w-8 h-8">
            <AvatarImage src="/images/placeholder.svg" />
            <AvatarFallback>{senderInitial}</AvatarFallback>
        </Avatar>
    );
}

interface MessageAvatarProps {
    senderInitial: string;
}
