import * as React from "react";
import { Eye, EyeOff, Mail, Phone, User, MapPin } from "lucide-react";

import * as z from "zod";

import { Button } from "@/Components/ui/button";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Form } from "@/Components/ui/form";

import { Link, router } from "@inertiajs/react";
import AuthLayout from "@/Layouts/AuthLayout";
import { FormInputField } from "@/Components/FormInputField";
import { FormSelectField } from "@/Components/FormSelectFieldProps";
import { FormPasswordField } from "@/Components/FormPasswordField";

const registerSchema = z
    .object({
        name: z.string().min(2, "Name must be at least 2 characters"),
        surname: z.string().min(2, "Surname must be at least 2 characters"),
        email: z.string().email("Invalid email address"),
        phone: z.string().optional(),
        address: z.string().optional(),
        sex: z.enum(["male", "female", "other"]),
        password: z.string().min(8, "Password must be at least 8 characters"),
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords don't match",
        path: ["confirmPassword"],
    });

export default function Register() {
    const [isLoading, setIsLoading] = React.useState(false);

    const form = useForm<z.infer<typeof registerSchema>>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            name: "",
            surname: "",
            email: "",
            phone: "",
            address: "",
            sex: "male",
            password: "",
            confirmPassword: "",
        },
    });

    async function onSubmit(values: z.infer<typeof registerSchema>) {
        setIsLoading(true);
        console.log(values);
        router.post("/register", values);
        setIsLoading(false);
    }

    return (
        <div className="w-full p-8 space-y-6 bg-black border shadow-2xl rounded-2xl border-zinc-800">
            <div className="space-y-2 text-center">
                <h1 className="font-sans text-3xl font-bold text-transparent whitespace-nowrap bg-gradient-to-r from-blue-500 via-cyan-500 to-green-500 bg-clip-text">
                    SMAHUB
                </h1>
                <p className="text-zinc-400">
                    Create your account to get started
                </p>
            </div>
            <Form {...form}>
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-4"
                >
                    <div className="grid grid-cols-2 gap-4">
                        <FormInputField
                            control={form.control}
                            name="name"
                            label="Name"
                            placeholder="Enter your name"
                            Icon={User}
                        />
                        <FormInputField
                            control={form.control}
                            name="surname"
                            label="Surname"
                            placeholder="Enter your surname"
                            Icon={User}
                        />
                    </div>

                    <FormInputField
                        control={form.control}
                        name="email"
                        label="Email"
                        placeholder="Enter your email"
                        Icon={Mail}
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <FormInputField
                            control={form.control}
                            name="phone"
                            label="Phone"
                            placeholder="Enter your phone"
                            Icon={Phone}
                        />
                        <FormSelectField
                            control={form.control}
                            name="sex"
                            label="Sex"
                            placeholder="Select your sex"
                            options={[
                                { value: "male", label: "Male" },
                                { value: "female", label: "Female" },
                            ]}
                        />
                    </div>

                    <FormInputField
                        control={form.control}
                        name="address"
                        label="Address"
                        placeholder="Enter your address"
                        Icon={MapPin}
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <FormPasswordField
                            control={form.control}
                            name="password"
                            label="Password"
                            placeholder="Enter password"
                        />
                        <FormPasswordField
                            control={form.control}
                            name="confirmPassword"
                            label="Confirm Password"
                            placeholder="Confirm password"
                        />
                    </div>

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
                Already have an account?{" "}
                <Link
                    href="/login"
                    className="text-[#00A3FF] hover:text-[#0058FF] transition-colors hover:underline"
                >
                    Login here
                </Link>
            </div>
        </div>
    );
}

Register.layout = (page: React.ReactNode) => {
    return <AuthLayout title="Register">{page}</AuthLayout>;
};
