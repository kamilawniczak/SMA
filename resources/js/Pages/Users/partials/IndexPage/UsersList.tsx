import { useMemo, useState } from "react";

import ListRtk from "@/Components/ListRtk";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { useGetUsersInfiniteQuery } from "@/store/features/users/usersApi";
import { debounce } from "lodash";
import { Search } from "lucide-react";
import UserCard from "./UserCard";

export default function UsersList() {
    const [searchTerm, setSearchTerm] = useState<string | undefined>();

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
        <div className="container px-4 py-10 mx-auto">
            <Card className="w-full max-w-4xl mx-auto">
                <CardHeader>
                    <CardTitle className="text-3xl font-bold text-transparent bg-gradient-to-r from-blue-500 via-cyan-500 to-green-500 bg-clip-text">
                        Start a Conversation
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="relative mb-6">
                        <Search className="absolute w-4 h-4 -translate-y-1/2 text-muted-foreground top-1/2 left-3" />
                        <Input placeholder="Search by name or email..." onChange={handleSearch} className="pl-10" />
                    </div>
                    <ListRtk
                        rtkQuery={useGetUsersInfiniteQuery}
                        paramsRtkQuery={{
                            search: searchTerm,
                        }}
                        item={UserCard}
                        dataKey={"data"}
                        provideTag={"Users"}
                        height="h-full"
                    />
                </CardContent>
            </Card>
        </div>
    );
}
