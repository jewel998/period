import { describe, expect, it } from "vitest";

import { ConfigError, readFirebaseConfig } from "./read-firebase-config.ts";

const dev = {
  VITE_APP_ENV: "development",
  VITE_FIREBASE_API_KEY: "key-dev",
  VITE_FIREBASE_AUTH_DOMAIN: "happy-house-dev.firebaseapp.com",
  VITE_FIREBASE_PROJECT_ID: "happy-house-dev",
  VITE_FIREBASE_APP_ID: "1:111:web:aaa",
};
const prod = {
  ...dev,
  VITE_APP_ENV: "production",
  VITE_FIREBASE_API_KEY: "key-prod",
  VITE_FIREBASE_AUTH_DOMAIN: "happy-house.firebaseapp.com",
  VITE_FIREBASE_PROJECT_ID: "happy-house",
  VITE_FIREBASE_APP_ID: "1:222:web:bbb",
};

describe("readFirebaseConfig", () => {
  it("reads the development and the production project from their own env", () => {
    expect(readFirebaseConfig(dev).firebase.projectId).toBe("happy-house-dev");
    expect(readFirebaseConfig(prod).firebase.projectId).toBe("happy-house");
    expect(readFirebaseConfig(prod).appEnv).toBe("production");
  });

  it("leaves out the optional values when they are blank", () => {
    const config = readFirebaseConfig({ ...dev, VITE_FIREBASE_STORAGE_BUCKET: "" });
    expect(config.firebase).not.toHaveProperty("storageBucket");
    expect(
      readFirebaseConfig({ ...dev, VITE_FIREBASE_STORAGE_BUCKET: "b" }).firebase.storageBucket,
    ).toBe("b");
  });

  it("names every missing or empty value at once", () => {
    const bad = { VITE_APP_ENV: "development", VITE_FIREBASE_API_KEY: "  " };
    expect(() => readFirebaseConfig(bad)).toThrow(ConfigError);
    const message = String(
      (() => {
        try {
          return readFirebaseConfig(bad);
        } catch (error) {
          return (error as ConfigError).problems.join("\n");
        }
      })(),
    );
    for (const key of [
      "VITE_FIREBASE_API_KEY",
      "VITE_FIREBASE_AUTH_DOMAIN",
      "VITE_FIREBASE_PROJECT_ID",
      "VITE_FIREBASE_APP_ID",
    ]) {
      expect(message).toContain(key);
    }
  });

  it("rejects an unknown environment name", () => {
    expect(() => readFirebaseConfig({ ...dev, VITE_APP_ENV: "staging" })).toThrow(ConfigError);
  });

  it("refuses a production build that points at the development project, and the reverse", () => {
    expect(() =>
      readFirebaseConfig({ ...prod, VITE_FIREBASE_PROJECT_ID: "happy-house-dev" }),
    ).toThrow(/looks like the development project/);
    expect(() => readFirebaseConfig({ ...dev, VITE_FIREBASE_PROJECT_ID: "happy-house" })).toThrow(
      /does not look like a development project/,
    );
  });

  it("does not mistake a project whose name merely contains the letters dev", () => {
    expect(readFirebaseConfig({ ...prod, VITE_FIREBASE_PROJECT_ID: "device-diary" }).appEnv).toBe(
      "production",
    );
  });
});
