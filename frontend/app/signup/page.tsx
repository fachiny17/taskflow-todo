import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth-screen";

export const metadata: Metadata = {
  title: "Create account · Taskflow",
};

export default function SignupPage() {
  return <AuthScreen mode="signup" />;
}
