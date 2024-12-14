import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, MapPin, Phone, Upload, User } from "lucide-react";
import React, { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import * as z from "zod";

import PrimaryButton from "@/Components/PrimaryButton";
import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/Components/ui/select";

const personalInfoSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    surname: z.string().min(2, "Surname must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    phone: z.string().optional(),
    address: z.string().optional(),
    sex: z.enum(["male", "female", "other"]),
    avatar: z.string().optional(),
});

type PersonalInfoInputs = z.infer<typeof personalInfoSchema>;

export const PersonalInfoForm: React.FC = () => {
    const [avatar, setAvatar] = useState<string | null>(null);

    const personalInfoForm = useForm<PersonalInfoInputs>({
        resolver: zodResolver(personalInfoSchema),
        defaultValues: {
            name: "",
            surname: "",
            email: "",
            phone: "",
            address: "",
            sex: "male",
            avatar: "",
        },
    });

    const onPersonalInfoSubmit: SubmitHandler<PersonalInfoInputs> = (data) => {
        console.log(data);
    };

    const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatar(reader.result as string);
                personalInfoForm.setValue("avatar", reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <Form {...personalInfoForm}>
            <form
                onSubmit={personalInfoForm.handleSubmit(onPersonalInfoSubmit)}
                className="space-y-4"
            >
                <div className="flex items-center mb-4 space-x-4">
                    <Avatar className="w-24 h-24">
                        <AvatarImage src={avatar || "/placeholder.svg"} />
                        <AvatarFallback>
                            {personalInfoForm.getValues("name").charAt(0)}
                            {personalInfoForm.getValues("surname").charAt(0)}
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
                        <Button asChild>
                            <label
                                htmlFor="avatar-upload"
                                className="cursor-pointer"
                            >
                                <Upload className="w-4 h-4 mr-2" />
                                Upload New Picture
                            </label>
                        </Button>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        control={personalInfoForm.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Name</FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <User className="absolute left-3 top-2.5 h-5 w-5 text-zinc-500" />
                                        <Input
                                            placeholder="Your name"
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
                        control={personalInfoForm.control}
                        name="surname"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Surname</FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <User className="absolute left-3 top-2.5 h-5 w-5 text-zinc-500" />
                                        <Input
                                            placeholder="Your surname"
                                            className="pl-10"
                                            {...field}
                                        />
                                    </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                <FormField
                    control={personalInfoForm.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-2.5 h-5 w-5 text-zinc-500" />
                                    <Input
                                        placeholder="Your email"
                                        className="pl-10"
                                        {...field}
                                    />
                                </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        control={personalInfoForm.control}
                        name="phone"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Phone</FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-2.5 h-5 w-5 text-zinc-500" />
                                        <Input
                                            placeholder="Your phone number"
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
                        control={personalInfoForm.control}
                        name="sex"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Sex</FormLabel>
                                <Select
                                    onValueChange={field.onChange}
                                    defaultValue={field.value}
                                >
                                    <FormControl>
                                        <SelectTrigger className="bg-zinc-900/50 border-zinc-700 focus:border-[#00A3FF] transition-colors">
                                            <SelectValue placeholder="Select your sex" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent className="bg-zinc-900 border-zinc-700">
                                        <SelectItem value="male">
                                            Male
                                        </SelectItem>
                                        <SelectItem value="female">
                                            Female
                                        </SelectItem>
                                        <SelectItem value="other">
                                            Other
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                <FormField
                    control={personalInfoForm.control}
                    name="address"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Address</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-2.5 h-5 w-5 text-zinc-500" />
                                    <Input
                                        placeholder="Your address"
                                        className="pl-10"
                                        {...field}
                                    />
                                </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <PrimaryButton type="submit">
                    Update Personal Information
                </PrimaryButton>
            </form>
        </Form>
    );
};
