export type EmailCheck =
  | { readonly ok: true; readonly address: string }
  | { readonly ok: false; readonly message: string };

const MAX_LENGTH = 254;
const MAX_LOCAL = 64;
const ADDRESS = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)*\.[A-Za-z]{2,}$/;

/** Checks the shape of an address. Nothing is looked up and nothing is sent anywhere. */
export function checkEmail(raw: string): EmailCheck {
  const value = raw.trim();
  if (value === '') return { ok: false, message: 'Enter an email address first.' };
  const local = value.slice(0, value.indexOf('@'));
  if (value.length > MAX_LENGTH || local.length > MAX_LOCAL || !ADDRESS.test(value)) {
    return { ok: false, message: 'That does not look like an address. Try name@example.com.' };
  }
  return { ok: true, address: value };
}
