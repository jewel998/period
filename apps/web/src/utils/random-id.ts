/** A random id of `bytes` random bytes, written in hexadecimal. 16 bytes is 128 bits, which nobody can guess. */
export function randomId(bytes: number): string {
  const values = crypto.getRandomValues(new Uint8Array(bytes));
  return [...values].map((value) => value.toString(16).padStart(2, "0")).join("");
}
