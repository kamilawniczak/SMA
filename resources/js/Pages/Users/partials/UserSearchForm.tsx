import { Form, FormControl, FormField, FormItem } from "@/Components/ui/form";
import { Input } from "@/Components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search } from "lucide-react";
import { useForm } from "react-hook-form";
import * as z from "zod";

export const searchSchema = z.object({
    search: z.string().optional(),
});

export type SearchInputs = z.infer<typeof searchSchema>;

interface UserSearchFormProps {
    onSubmit: (data: SearchInputs) => void;
}

export default function UserSearchForm({ onSubmit }: UserSearchFormProps) {
    const form = useForm<SearchInputs>({
        resolver: zodResolver(searchSchema),
        defaultValues: {
            search: "",
        },
    });

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="mb-6">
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
                                            form.handleSubmit(onSubmit)();
                                        }}
                                    />
                                </div>
                            </FormControl>
                        </FormItem>
                    )}
                />
            </form>
        </Form>
    );
}
