import { useEffect, useMemo, useState } from "react";

import EmptyState from "@/Components/EmptyState";
import Spinner from "@/Components/Spinner";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { usePaginatedData } from "@/Hooks/usePaginatedData";
import { debounce } from "@/lib/debounce";
import { UserResource } from "@/types/model";
import { MessageSquare } from "lucide-react";
import InfiniteScroll from "react-infinite-scroll-component";
import UserCard from "./UserCard";
import UserSearchForm from "./UserSearchForm";

export default function UsersList() {
    const [searchTerm, setSearchTerm] = useState<string | undefined>();
    const {
        data: users,
        isLoading,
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

    const showEmptyState = users.length === 0 && !isLoading;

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
                            loader={<Spinner />}
                            scrollableTarget="usersScrollableDiv"
                        >
                            {showEmptyState ? (
                                <EmptyState
                                    icon={MessageSquare}
                                    title="No users found"
                                    description={`No results for "${searchTerm}". Try different search terms.`}
                                    iconClassName="text-muted-foreground/50"
                                />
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
