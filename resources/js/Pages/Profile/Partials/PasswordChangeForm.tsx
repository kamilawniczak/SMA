import PrimaryButton from "@/Components/PrimaryButton";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/Components/ui/form";
import { Input } from "@/Components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";
import React from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import * as z from "zod";

const passwordChangeSchema = z
    .object({
        currentPassword: z.string().min(1, "Current password is required"),
        newPassword: z
            .string()
            .min(8, "New password must be at least 8 characters"),
        confirmNewPassword: z
            .string()
            .min(8, "Confirm new password must be at least 8 characters"),
    })
    .refine((data) => data.newPassword === data.confirmNewPassword, {
        message: "Passwords don't match",
        path: ["confirmNewPassword"],
    });

type PasswordChangeInputs = z.infer<typeof passwordChangeSchema>;

export const PasswordChangeForm: React.FC = () => {
    const passwordChangeForm = useForm<PasswordChangeInputs>({
        resolver: zodResolver(passwordChangeSchema),
        defaultValues: {
            currentPassword: "",
            newPassword: "",
            confirmNewPassword: "",
        },
    });

    const onPasswordChangeSubmit: SubmitHandler<PasswordChangeInputs> = (
        data,
    ) => {
        console.log(data);
    };

    return (
        <Form {...passwordChangeForm}>
            <form
                onSubmit={passwordChangeForm.handleSubmit(
                    onPasswordChangeSubmit,
                )}
                className="space-y-4"
            >
                <FormField
                    control={passwordChangeForm.control}
                    name="currentPassword"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Current Password</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-2.5 h-5 w-5 text-zinc-500" />
                                    <Input
                                        type="password"
                                        placeholder="Your current password"
                                        className="pl-10"
                                        {...field}
                                    />
                                </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={passwordChangeForm.control}
                    name="newPassword"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>New Password</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-2.5 h-5 w-5 text-zinc-500" />
                                    <Input
                                        type="password"
                                        placeholder="Your new password"
                                        className="pl-10"
                                        {...field}
                                    />
                                </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={passwordChangeForm.control}
                    name="confirmNewPassword"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Confirm New Password</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-2.5 h-5 w-5 text-zinc-500" />
                                    <Input
                                        type="password"
                                        placeholder="Confirm your new password"
                                        className="pl-10"
                                        {...field}
                                    />
                                </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <PrimaryButton type="submit">Change Password</PrimaryButton>
            </form>
        </Form>
    );
};
