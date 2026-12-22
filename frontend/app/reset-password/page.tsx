import type { Metadata } from "next";
import { ResetPasswordScreen } from "@/components/reset-password-screen";

export const metadata: Metadata = {
  title: "Choose a new password · Taskflow",
};

export default function ResetPasswordPage() {
  return <ResetPasswordScreen />;
}
