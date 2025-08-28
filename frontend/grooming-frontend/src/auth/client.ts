import {
  signIn,
  signOut,
  signUp,
  confirmSignUp,
  resendSignUpCode,
  resetPassword,
  confirmResetPassword,
  fetchAuthSession,
  getCurrentUser,
} from "aws-amplify/auth";

/*
 * Sign up (collect BOTH username and email, plus password).
 * - Your Cognito pool requires the 'email' attribute.
 * - After this, the user can sign in with username+password (or email+password).
 */
export async function doSignUp(input: { username: string; email: string; password: string }) {
  return signUp({
    username: input.username, // their chosen handle or you can pass email if you prefer
    password: input.password,
    options: {
      autoSignIn: true,
      userAttributes: { email: input.email }, // always present -> no TS complaints
    },
  });
}

/* Confirm sign-up with the emailed code */
export function confirm(usernameOrEmail: string, code: string) {
  return confirmSignUp({ username: usernameOrEmail, confirmationCode: code });
}

/* Resend the confirmation code */
export function resendCode(usernameOrEmail: string) {
  return resendSignUpCode({ username: usernameOrEmail });
}

/*
 * Sign in.
* - Your UI can be username+password only.
* - If you want to let email login too, just pass the email in the same field.
 */
export function doSignIn(usernameOrEmail: string, password: string) {
  return signIn({ username: usernameOrEmail, password });
}

/* Sign out */
export function doSignOut() {
  return signOut();
}

/* Start forgot-password flow (Cognito emails a reset code) */
export function startReset(usernameOrEmail: string) {
  return resetPassword({ username: usernameOrEmail });
}

/* Finish forgot-password flow: provide code + new password */
export function finishReset(usernameOrEmail: string, code: string, newPassword: string) {
  return confirmResetPassword({
    username: usernameOrEmail,
    confirmationCode: code,
    newPassword,
  });
}

/* Get the current access token (send this to your backend) */
export async function getAccessToken(): Promise<string | null> {
  const s = await fetchAuthSession();
  return s.tokens?.accessToken?.toString() ?? null;
}

/* Read the ID token payload (useful for claims like email, groups, etc.) */
export async function getIdPayload(): Promise<Record<string, unknown>> {
  const s = await fetchAuthSession();
  return (s.tokens?.idToken?.payload as Record<string, unknown>) ?? {};
}

/* Throws if not signed in; otherwise returns the current user summary */
export function currentUser() {
  return getCurrentUser();
}
