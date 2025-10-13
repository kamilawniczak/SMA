import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { Button } from "@/Components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/Components/ui/dialog";
import { Input } from "@/Components/ui/input";
import { useChat } from "@/Context/ChatContext";
import { Conversation } from "@/types/model";
import { useForm } from "@inertiajs/react";
import { Loader2, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

interface EditGroupDialogProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    conversation: Conversation;
}

export function EditGroupDialog({ isOpen, setIsOpen, conversation }: EditGroupDialogProps) {
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const { conversations } = useChat();

    const { data, setData, post, processing, errors, reset } = useForm({
        name: "",
        avatar: null as File | null,
        remove_avatar: false,
    });

    useEffect(() => {
        if (isOpen) {
            setData((data) => ({
                ...data,
                name: conversation.name || "",
                avatar: null,
                remove_avatar: false,
                _method: "PATCH",
            }));
            setAvatarPreview(null);
        }
    }, [isOpen, conversation]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setData((data) => ({
            ...data,
            avatar: file,
            remove_avatar: false,
        }));

        if (file) {
            setAvatarPreview(URL.createObjectURL(file));
        } else {
            setAvatarPreview(null);
        }
    };

    const handleRemoveAvatar = () => {
        setData((data) => ({
            ...data,
            avatar: null,
            remove_avatar: true,
        }));
        setAvatarPreview(null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route("conversations.update", { conversation: conversation.id }), {
            preserveScroll: true,
            onSuccess: () => {
                setIsOpen(false);
                conversations.updateConversationDetails(conversation.id, {
                    name: data.name,
                    avatar: avatarPreview || conversation.avatar,
                });
            },
            onFinish: () => {
                if (avatarPreview) {
                    URL.revokeObjectURL(avatarPreview);
                }
            },
        });
    };

    const currentAvatarSrc = data.remove_avatar ? null : avatarPreview || conversation.avatar;

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Edit Group Details</DialogTitle>
                    <DialogDescription>Update the name and avatar for this group chat.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="grid gap-4 py-4">
                    <div className="relative flex justify-center">
                        <Avatar className="w-24 h-24">
                            <AvatarImage src={currentAvatarSrc ?? undefined} alt="Group avatar preview" />
                            <AvatarFallback className="text-2xl">
                                {(data.name || conversation.name || "G").charAt(0).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        {currentAvatarSrc && (
                            <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                className="absolute top-0 right-[calc(50%-60px)] rounded-full size-7 bg-primary-foreground p-1"
                                onClick={handleRemoveAvatar}
                            >
                                <Trash2 className="w-4 h-4 text-red-600" />
                            </Button>
                        )}
                    </div>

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
                            accept="image/*"
                            onChange={handleFileChange}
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
