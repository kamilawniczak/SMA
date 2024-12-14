import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import * as React from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Form } from "@/Components/ui/form";
import { Link, router } from "@inertiajs/react";

import { FormInputField } from "@/Components/FormInputField";
import { FormPasswordField } from "@/Components/FormPasswordField";
import PrimaryButton from "@/Components/PrimaryButton";
import { useAction } from "@/Hooks/useAction";
import { useFieldErrors } from "@/Hooks/useFieldErrors";
import AuthLayout from "@/Layouts/AuthLayout";
import { toast } from "react-toastify";

const loginSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});

type LoginInput = z.infer<typeof loginSchema>;

export default function Login() {
    const form = useForm<LoginInput>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    const { execute, fieldErrors, isLoading } = useAction<LoginInput, any>(
        (values) => {
            return new Promise((resolve) => {
                router.post(route("login"), values, {
                    onSuccess: (page) => {
                        resolve({ data: page.props });
                    },
                    onError: (errors) => {
                        resolve({ fieldErrors: errors });
                    },
                });
            });
        },
        {
            onError: () => {
                toast.error("An unexpected error occurred. Please try again.");
                form.reset();
            },
        },
    );

    useFieldErrors(form, fieldErrors);

    const onSubmit = (values: LoginInput) => {
        execute(values);
    };

    return (
        <div className="w-full p-8 space-y-6 bg-black border shadow-2xl rounded-2xl border-zinc-800">
            <div className="space-y-2 text-center">
                <h1 className="font-sans text-4xl font-bold text-transparent whitespace-nowrap bg-gradient-to-r from-blue-500 via-cyan-500 to-green-500 bg-clip-text">
                    SMAHUB
                </h1>
                <p className="text-zinc-400">
                    Enter your credentials to access your account
                </p>
            </div>
            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-4"
                >
                    <FormInputField
                        control={form.control}
                        name="email"
                        label="Email"
                        placeholder="Enter your email"
                        Icon={Mail}
                    />

                    <FormPasswordField
                        control={form.control}
                        name="password"
                        label="Password"
                        placeholder="Enter your password"
                    />
                    <PrimaryButton type="submit" isLoading={isLoading}>
                        Login
                    </PrimaryButton>
                </form>
            </Form>
            <div className="text-sm text-center text-zinc-400">
                Don't have an account?{" "}
                <Link
                    href="/register"
                    className="text-[#00A3FF] hover:text-[#0058FF] transition-colors hover:underline"
                >
                    Register here
                </Link>
            </div>
        </div>
    );
}

Login.layout = (page: React.ReactNode) => (
    <AuthLayout title="Login">{page}</AuthLayout>
);
