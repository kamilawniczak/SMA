import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import * as React from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Form } from "@/Components/ui/form";
import { Link } from "@inertiajs/react";

import { FormInputField } from "@/Components/FormInputField";
import { FormPasswordField } from "@/Components/FormPasswordField";
import PrimaryButton from "@/Components/PrimaryButton";
import { useInertiaRequest } from "@/Hooks/useInertiaRequest";
import AuthLayout from "@/Layouts/AuthLayout";
import { chatApi } from "@/store/features/chat/chatApi";
import { userApi } from "@/store/features/users/usersApi";
import { useAppDispatch } from "@/store/hooks";
import { useEffect } from "react";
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

    const { execute, fieldErrors, isLoading } = useInertiaRequest<LoginInput>({
        form,
        url: route("login"),
        onSuccess: () => {
            toast.success("Login successful!");
            form.reset();
        },
        onError: (errors) => {
            toast.error("Login failed. Please check your credentials.");
        },
    });

    const dispatch = useAppDispatch();

    useEffect(() => {
        dispatch(chatApi.util.resetApiState());
        dispatch(userApi.util.resetApiState());
    }, []);

    const onSubmit = (values: LoginInput) => {
        execute(values);
    };

    return (
        <div className="w-full p-8 space-y-6 bg-black border shadow-2xl rounded-2xl border-zinc-800">
            <div className="space-y-2 text-center">
                <h1 className="font-sans text-4xl font-bold text-transparent whitespace-nowrap bg-gradient-to-r from-blue-500 via-cyan-500 to-green-500 bg-clip-text">
                    SMAHUB
                </h1>
                <p className="text-zinc-400">Enter your credentials to access your account</p>
            </div>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormInputField
                        control={form.control}
                        name="email"
                        label="Email"
                        placeholder="Enter your email"
                        Icon={Mail}
                        inputProps={{
                            className:
                                "pl-10 text-white bg-zinc-900 border-zinc-700 placeholder:text-zinc-500 focus:border-blue-500",
                            autoComplete: "email",
                        }}
                    />

                    <FormPasswordField
                        control={form.control}
                        name="password"
                        label="Password"
                        placeholder="Enter your password"
                        inputProps={{
                            className:
                                "pl-10 text-white bg-zinc-900 border-zinc-700 placeholder:text-zinc-500 focus:border-blue-500",
                            autoComplete: "current-password",
                        }}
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

Login.layout = (page: React.ReactNode) => <AuthLayout title="Login">{page}</AuthLayout>;
