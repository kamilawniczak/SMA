import { useCallback, useState } from "react";

type FieldErrors<T> = {
    [K in keyof T]?: string[];
};

type ActionState<TInput, TOutput> = {
    fieldErrors?: FieldErrors<TInput>;
    error?: string | null;
    data?: TOutput;
};

type UseActionOptions<TOutput> = {
    onSuccess?: (data: TOutput) => void;
    onError?: (error: string) => void;
    onComplete?: () => void;
};

export const useAction = <TInput, TOutput>(
    action: (data: TInput) => Promise<ActionState<TInput, TOutput>>,
    options: UseActionOptions<TOutput> = {},
) => {
    const [fieldErrors, setFieldErrors] = useState<
        FieldErrors<TInput> | undefined
    >(undefined);

    const [error, setError] = useState<string | undefined>(undefined);
    const [data, setData] = useState<TOutput | undefined>(undefined);
    const [isLoading, setIsLoading] = useState(false);

    const execute = useCallback(
        async (input: TInput) => {
            setIsLoading(true);
            try {
                const result = await action(input);

                if (!result) {
                    return;
                }

                setFieldErrors(result?.fieldErrors);

                if (result.error) {
                    setError(result.error);
                    options.onError?.(result.error);
                }

                if (result.data) {
                    setData(result.data);

                    options.onSuccess?.(result.data);
                }
            } catch (err) {
                const errorMessage =
                    err instanceof Error
                        ? err.message
                        : "An unexpected error occurred";

                setError(errorMessage);
                options.onError?.(errorMessage);
            } finally {
                setIsLoading(false);
                options.onComplete?.();
            }
        },
        [action, options],
    );

    return { execute, fieldErrors, error, data, isLoading };
};
