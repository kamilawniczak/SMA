import { FieldValues, Path, UseFormSetError } from "react-hook-form";

/**
 * Sets form field errors based on the Laravel validation errors.
 *
 * @param fieldErrors - The field errors returned from the Laravel backend.
 * @param setError - The setError function from react-hook-form.
 */
export function setFormErrors<T extends FieldValues>(
    fieldErrors: { [key: string]: string[] },
    setError: UseFormSetError<T>,
) {
    Object.entries(fieldErrors).forEach(([field, messages]) => {
        setError(field as Path<T>, {
            type: "server",
            message: messages[0] || "Invalid value",
        });
    });
}
