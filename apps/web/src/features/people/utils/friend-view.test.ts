import { describe, expect, it } from "vitest";

import { stripFriend } from "./friend-view.ts";

describe("stripFriend", () => {
  it("draws a friend with a name and an avatar the app knows", () => {
    expect(
      stripFriend(
        "ben",
        { displayName: " Ben ", avatar: { class: "animal", character: "fox" } },
        null,
      ),
    ).toEqual({
      id: "ben",
      identity: { displayName: "Ben", avatar: { class: "animal", character: "fox" } },
      presence: null,
    });
  });

  it("leaves out a card with no name or an avatar it cannot draw", () => {
    expect(
      stripFriend("a", { displayName: "", avatar: { class: "animal", character: "fox" } }, null),
    ).toBeNull();
    expect(
      stripFriend("b", { displayName: "Ben", avatar: { class: "alien", character: "x" } }, null),
    ).toBeNull();
  });
});
