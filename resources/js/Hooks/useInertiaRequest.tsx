import { router } from "@inertiajs/react";
import { useCallback, useState } from "react";
import { FieldValues, UseFormReturn } from "react-hook-form";
import { useFieldErrors } from "./useFieldErrors";

type FieldErrors<T> = {
    [K in keyof T]?: string[];
};

type RequestMethod = "get" | "post" | "put" | "patch" | "delete";

interface RequestOptions<TFormData extends FieldValues, TResponse> {
    form?: UseFormReturn<TFormData>;
    url: string;
    method?: RequestMethod;
    onSuccess?: (response: TResponse) => void;
    onError?: (fieldErrors: FieldErrors<TFormData>, error?: string) => void;
    onStart?: () => void;
    onFinish?: () => void;
    transform?: (data?: TFormData) => any;
}

export function useInertiaRequest<TData extends object = any, TResponse = any>(
    defaultOptions: RequestOptions<TData, TResponse>,
) {
    const [fieldErrors, setFieldErrors] = useState<FieldErrors<TData>>({});
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    if (defaultOptions.form) {
        useFieldErrors(defaultOptions.form, fieldErrors as Record<string, string[]>);
    }

    const execute = useCallback(
        async (data?: TData, options?: Partial<RequestOptions<TData, TResponse>>) => {
            const mergedOptions = { ...defaultOptions, ...options };
            const { url = "", method = "post", onSuccess, onError, onStart, onFinish, transform } = mergedOptions;

            setIsLoading(true);
            setError(null);
            setFieldErrors({});
            onStart?.();

            const transformedData = transform ? transform(data) : data;

            router.visit(url, {
                method,
                data: transformedData,
                preserveScroll: true,
                preserveState: true,
                onSuccess: (response) => {
                    onSuccess?.(response as TResponse);
                },
                onError: (errors) => {
                    if (typeof errors === "object") {
                        const fieldErrors = errors as unknown as FieldErrors<TData>;
                        setFieldErrors(fieldErrors);
                        onError?.(fieldErrors);
                    } else {
                        setError(errors as string);
                        onError?.({} as FieldErrors<TData>, errors as string);
                    }
                },
                onFinish: () => {
                    setIsLoading(false);
                    onFinish?.();
                },
            });
        },
        [defaultOptions],
    );

    const clearErrors = useCallback(() => {
        setFieldErrors({});
        setError(null);
    }, []);

    return {
        execute,
        fieldErrors,
        error,
        isLoading,
        clearErrors,
        setFieldErrors,
        setError,
    };
}
