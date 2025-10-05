import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/Components/ui/dialog";
import { usePaginatedData } from "@/Hooks/usePaginatedData";
import { Conversation, User } from "@/types/model";
import { useEffect, useState } from "react";
import { UserListItem } from "./UserListItem";

interface AddParticipantDialogProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    conversation: Conversation;
}

export function AddParticipantDialog({ isOpen, setIsOpen, conversation }: AddParticipantDialogProps) {
    const [searchTerm, setSearchTerm] = useState("");
    const {
        data: allUsers,
        fetchData,
        isLoading,
    } = usePaginatedData<User>({
        url: route("api.users.index"),
        initialParams: { per_page: 10 },
    });

    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            fetchData({ search: searchTerm, page: 1 });
        }, 300); // Debounce na 300ms, aby nie wysyłać żądania przy każdym naciśnięciu klawisza

        return () => clearTimeout(debounceTimer);
    }, [searchTerm]);

    // Odfiltruj użytkowników, którzy już są w konwersacji
    const existingParticipantIds = new Set(conversation.participants.map((p) => p.id));
    const usersToAdd = allUsers.filter((user) => !existingParticipantIds.has(user.id));

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Add Participant</DialogTitle>
                    <DialogDescription>Search for a user to add to this conversation.</DialogDescription>
                </DialogHeader>
                <div className="flex flex-col gap-4 py-4">
                    <div className="flex-1 overflow-y-auto max-h-64 scrollbar-primary">
                        {isLoading && usersToAdd.length === 0 && <p>Loading users...</p>}
                        {!isLoading && usersToAdd.length === 0 && <p>No users found.</p>}
                        <div className="space-y-1">
                            {usersToAdd.map((user) => (
                                <UserListItem
                                    key={user.id}
                                    user={user}
                                    conversationId={conversation.id}
                                    onUserAdded={() => setIsOpen(false)}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
