const isObject = <T>(value: T) => typeof value === "object" && value !== null;

export function equal<T>(a: T, b: T): boolean {
    if (a === b) return true;

    if (!isObject(a) || !isObject(b)) {
        return false;
    }

    const keysA = Object.keys(a) as Array<keyof T>;
    const keysB = Object.keys(b) as Array<keyof T>;

    if (keysA.length !== keysB.length) {
        return false;
    }

    for (const key of keysA) {
        if (!keysB.includes(key) || !equal(a[key], b[key])) {
            return false;
        }
    }

    return true;
}
