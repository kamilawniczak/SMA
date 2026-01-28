import { FormPasswordField } from "@/Components/FormPasswordField";
import PrimaryButton from "@/Components/PrimaryButton";
import { Form } from "@/Components/ui/form";
import { useAction } from "@/Hooks/useAction";
import { useFieldErrors } from "@/Hooks/useFieldErrors";
import { User } from "@/types/model";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "@inertiajs/react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import * as z from "zod";

const passwordChangeSchema = z
    .object({
        currentPassword: z.string().min(1, "Current password is required"),
        newPassword: z.string().min(8, "New password must be at least 8 characters"),
        confirmNewPassword: z.string().min(8, "Confirm new password must be at least 8 characters"),
    })
    .refine((data) => data.newPassword === data.confirmNewPassword, {
        message: "Passwords don't match",
        path: ["confirmNewPassword"],
    });

type PasswordChangeInputs = z.infer<typeof passwordChangeSchema>;

export const PasswordChangeForm = ({ user }: { user: User }) => {
    const form = useForm<PasswordChangeInputs>({
        resolver: zodResolver(passwordChangeSchema),
        defaultValues: {
            currentPassword: "",
            newPassword: "",
            confirmNewPassword: "",
        },
    });

    const { execute, fieldErrors, isLoading } = useAction<PasswordChangeInputs, any>((values) => {
        return new Promise((resolve) => {
            router.put(route("password.update", user.id), values, {
                onSuccess: (page) => {
                    resolve({ data: page.props });
                    form.reset();
                    toast.success("Password updated successfully");
                },
                onError: (errors) => {
                    resolve({ fieldErrors: errors });
                },
            });
        });
    });

    useFieldErrors(form, fieldErrors);

    const onSubmit = async (data: PasswordChangeInputs) => {
        await execute(data);
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormPasswordField
                    control={form.control}
                    name="currentPassword"
                    label="Current Password"
                    placeholder="Your current password"
                    inputProps={{
                        disabled: isLoading,
                        autoComplete: "new-password",
                    }}
                />
                <FormPasswordField
                    control={form.control}
                    name="newPassword"
                    label="New Password"
                    placeholder="Your new password"
                    inputProps={{
                        disabled: isLoading,
                    }}
                />
                <FormPasswordField
                    control={form.control}
                    name="confirmNewPassword"
                    label="Confirm New Password"
                    placeholder="Confirm your new password"
                    inputProps={{
                        disabled: isLoading,
                    }}
                />

                <PrimaryButton type="submit" isLoading={isLoading}>
                    Change Password
                </PrimaryButton>
            </form>
        </Form>
    );
};
