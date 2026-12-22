import type { Metadata } from "next";
import { ForgotPasswordScreen } from "@/components/forgot-password-screen";

export const metadata: Metadata = {
  title: "Reset password · Taskflow",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordScreen />;
}
