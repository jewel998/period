import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory } from "@tanstack/react-router";
import { describe, expect, it, vi } from "vitest";

import { createAppRouter } from "./router.ts";

// The route files load the stores, and the stores read `localStorage` when they are first imported. Node 22 has
// no `localStorage` (newer Node versions do), so give it a small in-memory one before the imports run.
vi.hoisted(() => {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
    clear: () => data.clear(),
    key: (index: number) => [...data.keys()][index] ?? null,
    get length() {
      return data.size;
    },
  });
});

describe("the router", () => {
  it("has the five tabs and the invite page as paths, with no prefix in the route itself", () => {
    const router = createAppRouter(new QueryClient(), {
      history: createMemoryHistory({ initialEntries: ["/"] }),
      basepath: "",
    });
    expect(Object.keys(router.routesByPath).toSorted()).toEqual([
      "/",
      "/calendar",
      "/insights",
      "/join",
      "/people",
      "/settings",
    ]);
  });

  it("serves the app under the base path", async () => {
    const router = createAppRouter(new QueryClient(), {
      history: createMemoryHistory({ initialEntries: ["/period/calendar"] }),
      basepath: "/period",
    });
    await router.load();
    // The browser's address keeps the base, and the router matches the path without it.
    expect(router.history.location.pathname).toBe("/period/calendar");
    expect(router.state.location.pathname).toBe("/calendar");
    expect(router.state.matches.at(-1)?.routeId).toBe("/calendar");
  });
});
