import { Button } from "@/Components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/Components/ui/dialog";
import { Input } from "@/Components/ui/input";
import { Conversation } from "@/types/model";
import { useForm } from "@inertiajs/react";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

interface EditGroupDialogProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    conversation: Conversation;
}

export function EditGroupDialog({ isOpen, setIsOpen, conversation }: EditGroupDialogProps) {
    const { data, setData, post, processing, errors, reset, recentlySuccessful } = useForm({
        name: conversation.name || "",
        avatar: null as File | null,
        _method: "PATCH",
    });

    useEffect(() => {
        setData("name", conversation.name || "");
    }, [conversation.id]);

    useEffect(() => {
        if (recentlySuccessful) {
            setIsOpen(false);
            reset("avatar");
        }
    }, [recentlySuccessful]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route("conversations.update", { conversation: conversation.id }), {
            preserveScroll: true,
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Edit Group Details</DialogTitle>
                    <DialogDescription>Update the name and avatar for this group chat.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                    <div className="grid items-center grid-cols-4 gap-4">
                        <label htmlFor="name" className="text-right">
                            Name
                        </label>
                        <Input
                            id="name"
                            value={data.name}
                            onChange={(e) => setData("name", e.target.value)}
                            className="col-span-3"
                        />
                        {errors.name && <p className="col-span-4 text-sm text-destructive">{errors.name}</p>}
                    </div>
                    <div className="grid items-center grid-cols-4 gap-4">
                        <label htmlFor="avatar" className="text-right">
                            Avatar
                        </label>
                        <Input
                            id="avatar"
                            type="file"
                            onChange={(e) => setData("avatar", e.target.files ? e.target.files[0] : null)}
                            className="col-span-3"
                        />
                        {errors.avatar && <p className="col-span-4 text-sm text-destructive">{errors.avatar}</p>}
                    </div>
                    <div className="flex justify-end">
                        <Button type="submit" disabled={processing}>
                            {processing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Save Changes
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
