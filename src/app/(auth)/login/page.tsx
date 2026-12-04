import { LoginForm } from "@/components/auth/login-form";

export const metadata = {
  title: "Přihlášení",
};

export default function Page() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted p-4">
      <LoginForm />
    </main>
  );
}
