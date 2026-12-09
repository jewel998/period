import { describe, expect, it } from "vitest";

import { inviteLink, tokenFromHash } from "./invite-link.ts";

const TOKEN = "0123456789abcdef0123456789abcdef";

describe("the invite link", () => {
  it("keeps the token after a #, so it is never sent to a server", () => {
    expect(inviteLink("https://jewel998.github.io", "/period/", TOKEN)).toBe(
      `https://jewel998.github.io/period/join#${TOKEN}`,
    );
    expect(inviteLink("https://jewel998.github.io", "/period", TOKEN)).toBe(
      `https://jewel998.github.io/period/join#${TOKEN}`,
    );
  });

  it("reads the token back, and nothing that is not one", () => {
    expect(tokenFromHash(`#${TOKEN}`)).toBe(TOKEN);
    expect(tokenFromHash(TOKEN)).toBe(TOKEN);
    expect(tokenFromHash("#nope")).toBeNull();
    expect(tokenFromHash("")).toBeNull();
  });
});
