import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};

export const useHydrated = () =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
