import { useChat } from "@/Context/ChatContext";

export default function TypingIndicator() {
    const { typingUsers, currentConversationId } = useChat();

    const currentTypingUsers = typingUsers[currentConversationId!] || [];

    if (currentTypingUsers.length === 0) {
        return null;
    }

    const maxUsersToShow = 3;
    const maxNameLength = 15;

    const displayedUsers = currentTypingUsers.slice(0, maxUsersToShow);

    const userNames = displayedUsers
        .map((user) => {
            const name =
                user.name.length > maxNameLength
                    ? user.name.substring(0, maxNameLength) + "..."
                    : user.name;
            return name;
        })
        .join(", ");

    const additionalUserCount = currentTypingUsers.length - maxUsersToShow;

    const typingText =
        additionalUserCount > 0
            ? `${userNames}, and ${additionalUserCount} other${
                  additionalUserCount > 1 ? "s" : ""
              } are typing...`
            : `${userNames} is typing`;

    return (
        <div className="absolute flex items-center px-3 py-1 space-x-2 rounded-sm -top-10 left-2 text-muted-foreground bg-muted/80 backdrop-blur-sm ">
            <span className="font-medium">{typingText}</span>
            <div className="flex gap-1">
                <span className="size-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="size-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="rounded-full size-2 bg-muted-foreground animate-bounce"></span>
            </div>
        </div>
    );
}
