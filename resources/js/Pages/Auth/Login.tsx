import * as React from "react";
import { Eye, EyeOff, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Button } from "@/Components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/Components/ui/form";
import { Input } from "@/Components/ui/input";
import { Link, router } from "@inertiajs/react";

import AuthLayout from "@/Layouts/AuthLayout";
import { FormInputField } from "@/Components/FormInputField";
import { FormPasswordField } from "@/Components/FormPasswordField";

const loginSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});

export default function Login() {
    const [isLoading, setIsLoading] = React.useState(false);

    const form = useForm<z.infer<typeof loginSchema>>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    async function onSubmit(values: z.infer<typeof loginSchema>) {
        setIsLoading(true);
        router.post("/login", values);

        setIsLoading(false);
    }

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

                    <Button
                        type="submit"
                        className="w-full px-4 py-2 font-semibold text-white transition-opacity rounded-md bg-gradient-to-r from-blue-500/50 via-cyan-500/50 to-green-500/50 hover:opacity-50"
                        disabled={isLoading}
                    >
                        {isLoading ? "Registering..." : "Register"}
                    </Button>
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
