import { useEffect, useMemo, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { usePaginatedData } from "@/Hooks/usePaginatedData";
import { debounce } from "@/lib/debounce";
import { UserResource } from "@/types/model";
import { UsersIcon } from "lucide-react";
import InfiniteScroll from "react-infinite-scroll-component";
import UserCard from "./UserCard";
import UserSearchForm from "./UserSearchForm";

export default function UsersList() {
    const [searchTerm, setSearchTerm] = useState<string | undefined>("");
    const {
        data: users,
        hasMorePages,
        fetchData: fetchMoreUsers,
        resetData: resetUsers,
    } = usePaginatedData<UserResource>({
        url: route("api.users.index"),
    });

    useEffect(() => {
        fetchMoreUsers();
    }, []);

    const debouncedFetch = useMemo(
        () =>
            debounce((term?: string) => {
                resetUsers();
                fetchMoreUsers({
                    global: term,
                    page: 1,
                });
            }, 300),
        [],
    );

    const handleSearch = (search?: string) => {
        setSearchTerm(search);
        debouncedFetch(search);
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
                    <UserSearchForm
                        onSubmit={({ search }) => {
                            handleSearch(search);
                        }}
                    />
                    <div id="usersScrollableDiv" className="overflow-y-auto h-[700px] scrollbar-primary">
                        <InfiniteScroll
                            dataLength={users.length}
                            next={fetchMoreUsers}
                            hasMore={hasMorePages}
                            loader={
                                <div className="flex justify-center my-4">
                                    <div className="w-8 h-8 border-4 border-gray-200 rounded-full border-t-blue-500 animate-spin"></div>
                                </div>
                            }
                            scrollableTarget="usersScrollableDiv"
                        >
                            {users.length === 0 ? (
                                <div className="flex flex-col items-center justify-center p-8 text-center">
                                    <div className="text-muted-foreground">
                                        <UsersIcon className="w-12 h-12 mx-auto mb-4" />
                                        <h3 className="text-lg font-medium">No users found</h3>
                                        {searchTerm && (
                                            <p className="text-sm">
                                                No results for "{searchTerm}". Try different search terms.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {users.map((user) => (
                                        <UserCard key={user.id} user={user} />
                                    ))}
                                </div>
                            )}
                        </InfiniteScroll>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
