export type AuthMode = "login" | "signup" | "reset";

export function messageForAuthError(error: unknown, mode: AuthMode): string {
  const raw = error instanceof Error ? error.message : "";
  const message = raw.toLowerCase();

  if (!raw) return "Something went wrong. Please try again.";
  if (message.includes("invalid login credentials")) {
    return "Incorrect email or password. Please try again.";
  }
  if (message.includes("email not confirmed")) {
    return "Please confirm your email address before logging in.";
  }
  if (message.includes("user already registered") || message.includes("already registered")) {
    return "An account with that email already exists. Try logging in instead.";
  }
  if (message.includes("password should be at least") || message.includes("password is too short")) {
    return "Use a password with at least 6 characters.";
  }
  if (message.includes("same password") || message.includes("different from your old password")) {
    return "Choose a new password that is different from the old one.";
  }
  if (message.includes("unable to validate email address") || message.includes("invalid email")) {
    return "Enter a valid email address.";
  }
  if (message.includes("rate limit") || message.includes("too many requests")) {
    return "Too many attempts. Wait a moment and try again.";
  }
  if (message.includes("only request this after") || message.includes("for security purposes")) {
    return "Please wait a moment before requesting another link.";
  }
  if (message.includes("failed to fetch") || message.includes("network")) {
    return "Could not reach the authentication service. Check your connection and try again.";
  }
  if (message.includes("email address not authorized")) {
    return "That email address is not allowed to sign up.";
  }

  if (mode === "signup") return "Could not create your account. Please try again.";
  if (mode === "reset") return "Could not update your password. Please try again.";
  return "Could not log you in. Please try again.";
}
