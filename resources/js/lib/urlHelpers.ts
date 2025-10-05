export function handleSearchParams({
    url = window.location.href,
    params = {},
    remove = [],
}: {
    url?: string;
    params?: { [key: string]: string | undefined | null };
    remove?: string[];
}): string {
    const urlObj = new URL(url);
    const searchParams = new URLSearchParams(urlObj.search);

    Object.keys(params).forEach((key) => {
        const value = params[key];
        if (value) {
            searchParams.set(key, value);
        } else {
            searchParams.delete(key);
        }
    });

    remove.forEach((key) => {
        searchParams.delete(key);
    });

    urlObj.search = searchParams.toString();
    return urlObj.toString();
}
