import { Mail, MapPin, Phone, User } from "lucide-react";
import * as React from "react";

import * as z from "zod";

import { Form } from "@/Components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { FormInputField } from "@/Components/FormInputField";
import { FormPasswordField } from "@/Components/FormPasswordField";
import PrimaryButton from "@/Components/PrimaryButton";
import { useInertiaRequest } from "@/Hooks/useInertiaRequest";
import AuthLayout from "@/Layouts/AuthLayout";
import { Link } from "@inertiajs/react";
import { toast } from "react-toastify";

const registerSchema = z
    .object({
        name: z.string().min(2, "Name must be at least 2 characters"),
        surname: z.string().min(2, "Surname must be at least 2 characters"),
        email: z.string().email("Invalid email address"),
        phone: z.string().optional(),
        address: z.string().optional(),
        sex: z.enum(["male", "female", "other"]),
        password: z.string().min(8, "Password must be at least 8 characters"),
        password_confirmation: z.string(),
    })
    .refine((data) => data.password === data.password_confirmation, {
        message: "Passwords don't match",
        path: ["password_confirmation"],
    });

type RegisterInput = z.infer<typeof registerSchema>;

export default function Register() {
    const form = useForm<RegisterInput>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            name: "",
            surname: "",
            email: "",
            phone: "",
            address: "",
            sex: "male",
            password: "",
            password_confirmation: "",
        },
    });

    const { execute, fieldErrors, isLoading } = useInertiaRequest<RegisterInput>({
        form,
        url: route("register"),
        onSuccess: () => {
            toast.success("Registration successful!");
            form.reset();
        },
        onError: (errors) => {
            toast.error("Registration failed. Please check the form for errors.");
        },
    });

    const onSubmit = (values: RegisterInput) => {
        execute(values);
    };

    return (
        <div className="w-full p-8 space-y-6 bg-black border shadow-2xl rounded-2xl border-zinc-800">
            <div className="space-y-2 text-center">
                <h1 className="font-sans text-3xl font-bold text-transparent whitespace-nowrap bg-gradient-to-r from-blue-500 via-cyan-500 to-green-500 bg-clip-text">
                    SMAHUB
                </h1>
                <p className="text-zinc-400">Create your account to get started</p>
            </div>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <FormInputField
                            control={form.control}
                            name="name"
                            label="Name"
                            placeholder="Enter your name"
                            Icon={User}
                            inputProps={{
                                className:
                                    "pl-10 text-white bg-zinc-900 border-zinc-700 placeholder:text-zinc-500 focus:border-blue-500",
                                autoComplete: "name",
                            }}
                        />
                        <FormInputField
                            control={form.control}
                            name="surname"
                            label="Surname"
                            placeholder="Enter your surname"
                            Icon={User}
                            inputProps={{
                                className:
                                    "pl-10 text-white bg-zinc-900 border-zinc-700 placeholder:text-zinc-500 focus:border-blue-500",
                                autoComplete: "surname",
                            }}
                        />
                    </div>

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

                    <div className="grid grid-cols-1 gap-4">
                        <FormInputField
                            control={form.control}
                            name="phone"
                            label="Phone"
                            placeholder="Enter your phone"
                            Icon={Phone}
                            inputProps={{
                                className:
                                    "pl-10 text-white bg-zinc-900 border-zinc-700 placeholder:text-zinc-500 focus:border-blue-500",
                                autoComplete: "tel",
                            }}
                        />
                        {/* <FormSelectField
                            control={form.control}
                            name="sex"
                            label="Sex"
                            placeholder="Select your sex"
                            options={[
                                { value: "male", label: "Male" },
                                { value: "female", label: "Female" },
                            ]}
                        /> */}
                    </div>

                    <FormInputField
                        control={form.control}
                        name="address"
                        label="Address"
                        placeholder="Enter your address"
                        Icon={MapPin}
                        inputProps={{
                            className:
                                "pl-10 text-white bg-zinc-900 border-zinc-700 placeholder:text-zinc-500 focus:border-blue-500",
                            autoComplete: "street-address",
                        }}
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <FormPasswordField
                            control={form.control}
                            name="password"
                            label="Password"
                            placeholder="Enter password"
                            inputProps={{
                                className:
                                    "px-10 text-white bg-zinc-900 border-zinc-700 placeholder:text-zinc-500 focus:border-blue-500",
                                autoComplete: "new-password",
                            }}
                        />
                        <FormPasswordField
                            control={form.control}
                            name="password_confirmation"
                            label="Confirm Password"
                            placeholder="Confirm password"
                            inputProps={{
                                className:
                                    "px-10 text-white bg-zinc-900 border-zinc-700 placeholder:text-zinc-500 focus:border-blue-500",
                                autoComplete: "new-password",
                            }}
                        />
                    </div>

                    <PrimaryButton type="submit" isLoading={isLoading}>
                        Register
                    </PrimaryButton>
                </form>
            </Form>
            <div className="text-sm text-center text-zinc-400">
                Already have an account?{" "}
                <Link href="/login" className="text-[#00A3FF] hover:text-[#0058FF] transition-colors hover:underline">
                    Login here
                </Link>
            </div>
        </div>
    );
}

Register.layout = (page: React.ReactNode) => {
    return <AuthLayout title="Register">{page}</AuthLayout>;
};
