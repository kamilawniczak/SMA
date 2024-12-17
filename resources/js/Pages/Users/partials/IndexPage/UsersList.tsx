import { useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { PaginatedData } from "@/types";
import { UserResource } from "@/types/model";
import UserCard from "./UserCard";
import UserSearchForm from "./UserSearchForm";

interface UsersListProps {
    users: PaginatedData<UserResource>;
}

export default function UsersList({ users }: UsersListProps) {
    const [filteredUsers, setFilteredUsers] = useState(users.data);

    const handleSearch = () => {};

    return (
        <div className="container px-4 py-10 mx-auto">
            <Card className="w-full max-w-4xl mx-auto">
                <CardHeader>
                    <CardTitle className="text-3xl font-bold text-transparent bg-gradient-to-r from-blue-500 via-cyan-500 to-green-500 bg-clip-text">
                        Start a Conversation
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <UserSearchForm onSubmit={handleSearch} />
                    <div className="space-y-4">
                        {filteredUsers.map((user) => (
                            <UserCard key={user.id} user={user} />
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
