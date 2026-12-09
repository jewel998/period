import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { createAppRouter } from "./router.ts";

describe("the router", () => {
  it("has the five tabs as paths, with no prefix in the route itself", () => {
    const router = createAppRouter(new QueryClient(), {
      history: createMemoryHistory({ initialEntries: ["/"] }),
      basepath: "",
    });
    expect(Object.keys(router.routesByPath).toSorted()).toEqual([
      "/",
      "/calendar",
      "/insights",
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
