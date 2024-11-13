export type Conversation = {
    id: number;
    user_one_id: number;
    user_two_id: number;
    created_at?: string;
    updated_at?: string;
    user_one?: User;
    user_two?: User;
    messages?: Message[];
};
export type File = {
    id: number;
    name: string;
    path: string;
    size: string;
    mime: string;
    type: FileType;
    fileable_id: number;
    fileable_type: string;
    created_at?: string;
    updated_at?: string;
    fileable?: any;
};
export type Group = {
    id: number;
    name: string;
    description?: string;
    owner_id: number;
    created_at?: string;
    updated_at?: string;
    users?: User[];
    owner?: User;
    messages?: Message[];
};
export type Message = {
    id: number;
    content?: string;
    status: MessageStatus;
    sender_id: number;
    messageable_id?: number;
    messageable_type?: string;
    deleted_at?: string;
    created_at?: string;
    updated_at?: string;
    sender?: User;
    messageable?: any;
    files?: File[];
};
export type User = {
    id: number;
    name: string;
    surname: string;
    email: string;
    phone?: string;
    address?: string;
    sex: UserSex;
    role: UserRole;
    avatar?: string;
    email_verified_at?: string;
    created_at?: string;
    updated_at?: string;
    groups?: Group[];
    messages?: Message[];
};
export enum FileType {
    IMAGE = "image",
    VIDEO = "video",
    AUDIO = "audio",
    DOCUMENT = "document",
    OTHER = "other",
}
export enum MessageStatus {
    SENT = "sent",
    DELIVERED = "delivered",
    READ = "read",
}
export enum UserRole {
    ADMIN = "admin",
    USER = "user",
}
export enum UserSex {
    MALE = "male",
    FEMALE = "female",
}
