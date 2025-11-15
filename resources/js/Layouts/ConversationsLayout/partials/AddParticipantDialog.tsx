import ListRtk from "@/Components/ListRtk";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/Components/ui/dialog";
import { Input } from "@/Components/ui/input";
import { useChat } from "@/Context/ChatContext";
import { chatApi, useGetPossibleParticipantsInfiniteQuery } from "@/store/features/chat/chatApi";
import { useAppDispatch } from "@/store/hooks";
import { debounce } from "lodash";
import { SearchIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { UserListItem } from "./UserListItem";

interface AddParticipantDialogProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
}

export function AddParticipantDialog({ isOpen, setIsOpen }: AddParticipantDialogProps) {
    const { currentConversation } = useChat();
    const [searchTerm, setSearchTerm] = useState("");
    const dispatch = useAppDispatch();

    const debouncedFetch = useMemo(
        () =>
            debounce((term: string) => {
                setSearchTerm(term);
            }, 300),
        [],
    );

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        debouncedFetch(e.target.value);
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Add Participant</DialogTitle>
                    <DialogDescription>Search for a user to add to this conversation.</DialogDescription>
                </DialogHeader>

                <div className="relative">
                    <Input
                        type="text"
                        placeholder="Search conversations"
                        value={undefined}
                        onChange={handleSearch}
                        className="pl-10"
                    />
                    <SearchIcon className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                </div>

                <ListRtk
                    rtkQuery={useGetPossibleParticipantsInfiniteQuery}
                    paramsRtkQuery={{ conversationId: currentConversation.id, search: searchTerm }}
                    item={UserListItem}
                    extraItemProps={{
                        conversationId: currentConversation.id,
                        onUserAdded: () => {
                            setIsOpen(false);
                            dispatch(chatApi.util.invalidateTags(["Conversations"]));
                        },
                    }}
                    dataKey={"data"}
                    provideTag={"Conversations"}
                    scrollableTarget="possible-participants"
                    height="max-h-[20rem]"
                />
            </DialogContent>
        </Dialog>
    );
}
