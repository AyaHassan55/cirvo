
"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { AuthFormField } from "./auth-form-field";
import { PhoneInput } from "./phone-input";

import {
    forgotPasswordSchema,
    type ForgotPasswordFormValues,
} from "../schemas/forgot-password.schema";

export function ForgotPasswordForm() {
    const {
        control,
        handleSubmit,
        watch,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<ForgotPasswordFormValues>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: {
            countryCode: "EG",
            phone: "",
        },
    });

    const onSubmit = async (values: ForgotPasswordFormValues) => {

        console.log("Forgot password:", values);


    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-5">
            <AuthFormField
                id="phone"
                label="Phone number"
                error={errors.phone?.message || errors.countryCode?.message}
            >
                <Controller
                    name="phone"
                    control={control}
                    render={({ field }) => (
                        <PhoneInput
                            name={field.name}
                            value={field.value}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            countryCode={watch("countryCode")}
                            onCountryCodeChange={(value) =>
                                setValue("countryCode", value, {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                })
                            }
                            disabled={isSubmitting}
                            invalid={!!errors.phone || !!errors.countryCode}
                        />
                    )}
                />
            </AuthFormField>

            <Button
                type="submit"
                variant="gradient"
                size="xl"
                className="w-full"
                disabled={isSubmitting}
            >
                {isSubmitting ? "Sending code..." : "Send code"}
            </Button>
        </form>
    );
}
