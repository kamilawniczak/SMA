import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, MapPin, Phone, Upload, User as UserIcon } from "lucide-react";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { FormInputField } from "@/Components/FormInputField";
import { FormSelectField } from "@/Components/FormSelectFieldProps";
import PrimaryButton from "@/Components/PrimaryButton";
import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { Button } from "@/Components/ui/button";
import { Form } from "@/Components/ui/form";
import { Input } from "@/Components/ui/input";
import { useAction } from "@/Hooks/useAction";
import { useFieldErrors } from "@/Hooks/useFieldErrors";
import { User } from "@/types/model";
import { router } from "@inertiajs/react";

const personalInfoSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    surname: z.string().min(2, "Surname must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    phone: z.string().optional(),
    address: z.string().optional(),
    sex: z.enum(["male", "female", "other"]),
    avatar: z.any().optional(),
});

type PersonalInfoInputs = z.infer<typeof personalInfoSchema>;

export const PersonalInfoForm = ({ user }: { user: User }) => {
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

    const form = useForm<PersonalInfoInputs>({
        resolver: zodResolver(personalInfoSchema),
        defaultValues: {
            name: user.name ?? "",
            surname: user.surname ?? "",
            email: user.email ?? "",
            phone: user.phone ?? "",
            address: user.address ?? "",
            sex: user.sex ?? "other",
            avatar: null,
        },
    });

    const { execute, fieldErrors, isLoading } = useAction<PersonalInfoInputs, any>((values) => {
        return new Promise((resolve) => {
            router.post(
                route("profile.update", { profile: user.id }),
                { ...values, _method: "put" },
                {
                    onSuccess: (page) => {
                        resolve({ data: page.props });
                    },
                    onError: (errors) => {
                        resolve({ fieldErrors: errors });
                    },
                    onFinish: () => {
                        router.reload({ only: ["profile"] });
                    },
                },
            );
        });
    });

    useFieldErrors(form, fieldErrors);

    const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setAvatarPreview(URL.createObjectURL(file));
            form.setValue("avatar", file);
        }
    };

    const submit = () => {
        execute(form.getValues());
    };

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(submit)} className="space-y-4">
                <div className="flex items-center mb-4 space-x-4">
                    <Avatar className="w-24 h-24">
                        <AvatarImage src={avatarPreview || user.avatar || "/placeholder.svg"} />
                        <AvatarFallback>
                            {user.name?.charAt(0)}
                            {user.surname?.charAt(0)}
                        </AvatarFallback>
                    </Avatar>
                    <div>
                        <Input
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarChange}
                            className="hidden"
                            id="avatar-upload"
                        />
                        <Button asChild disabled={isLoading}>
                            <label htmlFor="avatar-upload" className="cursor-pointer">
                                <Upload className="w-4 h-4 mr-2" />
                                {isLoading ? "Uploading..." : "Upload New Picture"}
                            </label>
                        </Button>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <FormInputField
                        control={form.control}
                        name="name"
                        label="Name"
                        placeholder="Your name"
                        Icon={UserIcon}
                        inputProps={{ disabled: isLoading }}
                    />
                    <FormInputField
                        control={form.control}
                        name="surname"
                        label="Surname"
                        placeholder="Your surname"
                        Icon={UserIcon}
                        inputProps={{ disabled: isLoading }}
                    />
                </div>
                <FormInputField
                    control={form.control}
                    name="email"
                    label="Email"
                    placeholder="Your email"
                    Icon={Mail}
                    inputProps={{
                        autoComplete: "email",
                        disabled: isLoading,
                    }}
                />
                <div className="grid grid-cols-2 gap-4">
                    <FormInputField
                        control={form.control}
                        name="phone"
                        label="Phone"
                        placeholder="Your phone number"
                        Icon={Phone}
                        inputProps={{
                            autoComplete: "tel",
                            disabled: isLoading,
                        }}
                    />
                    <FormSelectField
                        control={form.control}
                        name="sex"
                        label="Sex"
                        placeholder="Select your sex"
                        options={[
                            { value: "male", label: "Male" },
                            { value: "female", label: "Female" },
                            { value: "other", label: "Other" },
                        ]}
                        selectProps={{
                            disabled: isLoading,
                        }}
                    />
                </div>
                <FormInputField
                    control={form.control}
                    name="address"
                    label="Address"
                    placeholder="Your address"
                    Icon={MapPin}
                    inputProps={{ disabled: isLoading }}
                />
                <PrimaryButton type="submit" className="w-full mt-4" disabled={isLoading}>
                    Update Personal Information
                </PrimaryButton>
            </form>
        </Form>
    );
};
