import { useRef } from "react";

/**
 * A custom hook that returns a mutable ref object whose `.current` property is initialized to the passed argument (value).
 */
export const useUpdatingRef = <T>(value: T) => {
    const ref = useRef<T>(value);
    ref.current = value;
    return ref;
};
