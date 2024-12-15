"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MessageCircle, Search } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { Button } from "@/Components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Form, FormControl, FormField, FormItem } from "@/Components/ui/form";
import { Input } from "@/Components/ui/input";

const users = [
    {
        id: 1,
        name: "Alice Johnson",
        email: "alice@example.com",
        lastActive: "2 minutes ago",
    },
    {
        id: 2,
        name: "Bob Smith",
        email: "bob@example.com",
        lastActive: "1 hour ago",
    },
    {
        id: 3,
        name: "Charlie Brown",
        email: "charlie@example.com",
        lastActive: "Just now",
    },
    {
        id: 4,
        name: "Diana Prince",
        email: "diana@example.com",
        lastActive: "30 minutes ago",
    },
    {
        id: 5,
        name: "Ethan Hunt",
        email: "ethan@example.com",
        lastActive: "2 days ago",
    },
];

const searchSchema = z.object({
    search: z.string().optional(),
});

type SearchInputs = z.infer<typeof searchSchema>;

export default function UserListPage() {
    const [filteredUsers, setFilteredUsers] = useState(users);

    const form = useForm<SearchInputs>({
        resolver: zodResolver(searchSchema),
        defaultValues: {
            search: "",
        },
    });

    const onSubmit = (data: SearchInputs) => {
        const filtered = users.filter((user) => {
            const searchTerm = data.search?.toLowerCase() || "";
            return (
                user.name.toLowerCase().includes(searchTerm) ||
                user.email.toLowerCase().includes(searchTerm)
            );
        });
        setFilteredUsers(filtered);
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
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className="mb-6"
                        >
                            <FormField
                                control={form.control}
                                name="search"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormControl>
                                            <div className="relative">
                                                <Search className="absolute w-6 h-6 left-3 top-3 text-zinc-400" />
                                                <Input
                                                    placeholder="Search users..."
                                                    className="pl-12 text-lg border-none rounded-full h-14 bg-zinc-100 dark:bg-zinc-800"
                                                    {...field}
                                                    onChange={(e) => {
                                                        field.onChange(e);
                                                        form.handleSubmit(
                                                            onSubmit,
                                                        )();
                                                    }}
                                                />
                                            </div>
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                        </form>
                    </Form>

                    <div className="space-y-4">
                        {filteredUsers.map((user) => (
                            <Card
                                key={user.id}
                                className="flex items-center p-4 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800"
                            >
                                <Avatar className="w-16 h-16 mr-4">
                                    <AvatarImage
                                        src={`https://api.dicebear.com/6.x/initials/svg?seed=${user.name}`}
                                    />
                                    <AvatarFallback>
                                        {user.name
                                            .split(" ")
                                            .map((n) => n[0])
                                            .join("")}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <h3 className="text-xl font-semibold">
                                        {user.name}
                                    </h3>
                                    <p className="text-sm text-zinc-500">
                                        {user.email}
                                    </p>
                                    <p className="mt-1 text-xs text-zinc-400">
                                        Last active: {user.lastActive}
                                    </p>
                                </div>
                                <Button
                                    variant="outline"
                                    size="lg"
                                    className="ml-4"
                                >
                                    <MessageCircle className="w-5 h-5 mr-2" />
                                    Message
                                </Button>
                            </Card>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
