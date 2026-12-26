// Turns Firebase error codes into messages that say what to do.
const messages: Record<string, string> = {
  "auth/unauthorized-domain": "This website address is not allowed yet. Add it in Firebase under Authentication, Settings, Authorized domains.",
  "auth/operation-not-allowed": "This sign-in method is turned off. Enable it in Firebase under Authentication, Sign-in method.",
  "auth/configuration-not-found": "Firebase Authentication is not set up for this project yet.",
  "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups for this site and try again.",
  "auth/popup-closed-by-user": "The sign-in window closed before you finished.",
  "auth/cancelled-popup-request": "The sign-in window closed before you finished.",
  "auth/email-already-in-use": "That email already has an account. Sign in, or use Google if you joined with it.",
  "auth/account-exists-with-different-credential": "That email is registered with another method. Use the one you signed up with.",
  "auth/invalid-credential": "Wrong email or password. New here? Create an account. Joined with Google? Use the Google button.",
  "auth/invalid-email": "That email address is not valid.",
  "auth/weak-password": "Choose a password with at least 6 characters.",
  "auth/password-does-not-meet-requirements": "That password does not meet the project's password rules. Try a longer one with numbers and symbols.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
  "auth/network-request-failed": "Could not reach Firebase. Check your connection or ad blocker.",
};

export function authMessage(error: unknown) {
  const code = (error as { code?: string })?.code ?? "unknown";
  // The code is shown too, so it can be searched or reported.
  return `${messages[code] ?? "Sign-in failed."} (${code})`;
}
