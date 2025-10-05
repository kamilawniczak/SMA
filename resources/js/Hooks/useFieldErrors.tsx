import { useEffect } from "react";
import { FieldValues, Path, UseFormReturn } from "react-hook-form";

export function useFieldErrors<T extends FieldValues>(
    form: UseFormReturn<T>,
    fieldErrors: Record<string, string[]> | undefined,
) {
    useEffect(() => {
        if (fieldErrors) {
            Object.entries(fieldErrors).forEach(([field, messages]) => {
                let message;
                if (Array.isArray(messages)) {
                    message = messages[0];
                } else {
                    message = messages || "Invalid value";
                }

                form.setError(field as Path<T>, {
                    type: "server",
                    message,
                });
            });
        }
    }, [fieldErrors]);
}
