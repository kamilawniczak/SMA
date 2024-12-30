import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { ConfirmDialog } from "@/Components/ConfirmDialog";
import { FormInputField } from "@/Components/FormInputField";
import { Form } from "@/Components/ui/form";
import { useAction } from "@/Hooks/useAction";
import { useFieldErrors } from "@/Hooks/useFieldErrors";
import { User } from "@/types/model";
import { router } from "@inertiajs/react";

const deleteAccountSchema = z.object({
    password: z.string().min(1, "Password is required"),
});

type DeleteAccountInputs = z.infer<typeof deleteAccountSchema>;

export function DeleteAccountForm({ user }: { user: User }) {
    const form = useForm<DeleteAccountInputs>({
        resolver: zodResolver(deleteAccountSchema),
        defaultValues: {
            password: "",
        },
    });

    const { execute, fieldErrors, isLoading } = useAction<DeleteAccountInputs, any>((values) => {
        return new Promise((resolve) => {
            router.post(
                route("profile.destroy", { profile: user.id }),
                { ...values, _method: "delete" },
                {
                    onSuccess: (page) => {
                        resolve({ data: page.props });
                    },
                    onError: (errors) => {
                        resolve({ fieldErrors: errors });
                    },
                },
            );
        });
    });

    useFieldErrors(form, fieldErrors);

    const onSubmit = async (data: DeleteAccountInputs) => {
        execute({ password: data.password });
    };

    return (
        <Form {...form}>
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                <p className="text-sm text-red-500">
                    Deleting your account will permanently remove all of your data. This action cannot be undone.
                </p>
                <FormInputField
                    control={form.control}
                    name="password"
                    label="Password"
                    placeholder="Enter your password"
                    type="password"
                    inputProps={{
                        autoComplete: "new-password",
                        disabled: isLoading,
                    }}
                />

                <ConfirmDialog
                    triggerElement="Delete Account"
                    dialogTitle="Are you absolutely sure?"
                    dialogDescription="This action cannot be undone. This will permanently delete your account and remove your data from our servers."
                    confirmLabel="Yes, delete my account"
                    onConfirmClick={form.handleSubmit(onSubmit)}
                    isLoading={isLoading}
                    triggerButtonProps={{ variant: "destructive" }}
                    confirmButtonProps={{
                        variant: "destructive",
                        className: "bg-destructive hover:bg-destructive/90",
                    }}
                />
            </form>
        </Form>
    );
}
