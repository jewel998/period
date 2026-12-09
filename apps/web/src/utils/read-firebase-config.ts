import * as v from "valibot";

/**
 * The Firebase web config comes from the build mode's env file: `.env.development` for
 * `vite` and `vite build --mode development`, `.env.production` for `vite build`. These values are
 * public by design (they ship in the bundle), so they are safe to commit. The security is in the rules.
 */
const required = v.pipe(v.string(), v.trim(), v.minLength(1, "is empty"));

const schema = v.object({
  VITE_APP_ENV: v.picklist(["development", "production"], "must be development or production"),
  VITE_FIREBASE_API_KEY: required,
  VITE_FIREBASE_AUTH_DOMAIN: required,
  VITE_FIREBASE_PROJECT_ID: required,
  VITE_FIREBASE_APP_ID: required,
  VITE_FIREBASE_STORAGE_BUCKET: v.optional(v.string()),
  VITE_FIREBASE_MESSAGING_SENDER_ID: v.optional(v.string()),
});

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  storageBucket?: string;
  messagingSenderId?: string;
}

export interface AppConfig {
  appEnv: "development" | "production";
  firebase: FirebaseConfig;
}

export class ConfigError extends Error {
  readonly problems: string[];
  constructor(problems: string[]) {
    super(`The Firebase config is not usable:\n- ${problems.join("\n- ")}`);
    this.name = "ConfigError";
    this.problems = problems;
  }
}

/** Reads and checks the env. Throws a `ConfigError` that names every problem at once. */
export function readFirebaseConfig(env: Record<string, string | undefined>): AppConfig {
  const result = v.safeParse(schema, env);
  if (!result.success) {
    throw new ConfigError(
      result.issues.map((issue) => {
        const key = issue.path?.map((p) => String(p.key)).join(".") ?? "env";
        return `${key} ${issue.message}`;
      }),
    );
  }
  const e = result.output;
  // A production build that points at the development project would send real people's data to
  // the wrong place, and the reverse would put test data in the real project. Catch both.
  const looksLikeDev = /(^|[-_])dev(elopment)?($|[-_])/.test(e.VITE_FIREBASE_PROJECT_ID);
  if (e.VITE_APP_ENV === "production" && looksLikeDev) {
    throw new ConfigError([
      `VITE_FIREBASE_PROJECT_ID "${e.VITE_FIREBASE_PROJECT_ID}" looks like the development project, but this is a production build`,
    ]);
  }
  if (e.VITE_APP_ENV === "development" && !looksLikeDev) {
    throw new ConfigError([
      `VITE_FIREBASE_PROJECT_ID "${e.VITE_FIREBASE_PROJECT_ID}" does not look like a development project (name it with "-dev"), but this is a development build`,
    ]);
  }
  return {
    appEnv: e.VITE_APP_ENV,
    firebase: {
      apiKey: e.VITE_FIREBASE_API_KEY,
      authDomain: e.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: e.VITE_FIREBASE_PROJECT_ID,
      appId: e.VITE_FIREBASE_APP_ID,
      ...(e.VITE_FIREBASE_STORAGE_BUCKET ? { storageBucket: e.VITE_FIREBASE_STORAGE_BUCKET } : {}),
      ...(e.VITE_FIREBASE_MESSAGING_SENDER_ID
        ? { messagingSenderId: e.VITE_FIREBASE_MESSAGING_SENDER_ID }
        : {}),
    },
  };
}
