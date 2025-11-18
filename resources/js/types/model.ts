export type Conversation = {
    id: number;
    name: string;
    avatar: string;
    description: string | null;
    last_message?: { id: number; content: string };
    unread_count: number;
    last_seen: string | null;
    is_group: boolean;
    participants: ConversationParticipant[];
    created_by: null | UserResource;
    is_online: boolean;
    can_be_deleted: boolean;
};

export interface ConversationParticipant extends UserResource {
    has_conversation: boolean;
}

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
export interface Message {
    id: number;
    conversation_id: number;
    content: string;
    sender: UserResource;
    timestamp: string;
    status: MessageStatus;
    isOwn: boolean;
    files: FileResource[];
}
export type FileResource = {
    id: number;
    name: string;
    size: number;
    mime: string;
    type: FileType;
    url: string;
};
export type UserResource = {
    id: number;
    name: string;
    surname: string;
    email: string;
    avatar?: string;
    last_seen: string;
    last_seen_formatted: string;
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
    last_seen: string;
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

export type ApiResponse<T> = {
    success: boolean;
    data: T;
    message?: string;
};

export interface ApiErrorResponse {
    success: boolean;
    message: string;
    errors?: { [key: string]: string[] };
    debug?: any;
}

export type ApiInfiniteScrollResponse<T> = {
    data: T;
    count: number;
};
