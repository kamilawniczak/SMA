import axios, { AxiosError, AxiosResponse } from "axios";
import { useCallback, useState } from "react";
import { FieldValues, UseFormReturn } from "react-hook-form";
import { useFieldErrors } from "./useFieldErrors";

type FieldErrors<T> = {
    [K in keyof T]?: string[];
};

type RequestMethod = "get" | "post" | "put" | "patch" | "delete";

interface RequestOptions<TFormData extends FieldValues, TResponse> {
    form?: UseFormReturn<TFormData>;
    url?: string;
    method?: RequestMethod;
    onSuccess?: (response: AxiosResponse<TResponse>) => void;
    onError?: (fieldErrors: FieldErrors<TFormData>, error?: string) => void;
    onStart?: () => void;
    onFinish?: () => void;
    transform?: (data: TFormData) => any;
}

export function useAxiosRequest<TFormData extends FieldValues, TResponse = any>(
    defaultOptions: RequestOptions<TFormData, TResponse>,
) {
    const [fieldErrors, setFieldErrors] = useState<FieldErrors<TFormData>>({});
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    if (defaultOptions.form) {
        useFieldErrors(defaultOptions.form, fieldErrors as Record<string, string[]>);
    }

    const execute = useCallback(
        async (data?: TFormData, options?: Partial<RequestOptions<TFormData, TResponse>>) => {
            const mergedOptions = { ...defaultOptions, ...options };
            const { url = "", method = "get", onSuccess, onError, onStart, onFinish, transform } = mergedOptions;

            setIsLoading(true);
            setError(null);
            setFieldErrors({});
            onStart?.();

            const transformedData = data && transform ? transform(data) : data;

            try {
                const response = await axios({
                    method,
                    url,
                    data: transformedData,
                    params: method === "get" ? transformedData : undefined,
                });

                onSuccess?.(response);
                return response;
            } catch (err) {
                const error = err as AxiosError<any>;

                if (error.response?.status === 422) {
                    const validationErrors = error.response.data.errors as FieldErrors<TFormData>;
                    setFieldErrors(validationErrors);
                    onError?.(validationErrors);
                } else {
                    const errorMessage = error.response?.data?.message || error.message;
                    setError(errorMessage);
                    onError?.({} as FieldErrors<TFormData>, errorMessage);
                }
            } finally {
                setIsLoading(false);
                onFinish?.();
            }
        },
        [defaultOptions],
    );

    return {
        execute,
        fieldErrors,
        error,
        isLoading,
        clearErrors: useCallback(() => {
            setFieldErrors({});
            setError(null);
        }, []),
        setFieldErrors,
        setError,
    };
}
