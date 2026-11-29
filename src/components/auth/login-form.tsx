"use client";

import { authClient } from "@/lib/auth/auth-client";
import { useRouter } from "next/navigation";
import { SubmitEvent, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { LoaderCircle } from "lucide-react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import Image from "next/image";

export function LoginForm() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (ev: SubmitEvent<HTMLFormElement>) => {
    ev.preventDefault();

    if (isPending) return;

    const formData = new FormData(ev.currentTarget);

    setError(null);
    setIsPending(true);

    try {
      const result = await authClient.signIn.email({
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
        rememberMe: true,
      });

      if (result.error) {
        setError(result.error.status === 429 ? "Příliš mnoho pokusů. Zkuste to později." : "Přihlášení se nezdařilo. Zkontrolujte údaje.");
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setError("Nepodažilo se připojit k serveru.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="items-center text-center">
        <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-xl bg-muted">
          <Image src="/favicon.png" alt="Ikona" className="size-10 rounded-lg" width={40} height={40} />
        </div>
        <CardTitle className="text-xl">Personal AI Assistant</CardTitle>
        <CardDescription>Přihlaste se ke svému osobnímu asistentovi.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" name="email" autoComplete="username" type="email" required disabled={isPending} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pass">Heslo</Label>
            <Input id="pass" name="password" autoComplete="current-password" type="password" required disabled={isPending} />
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending && <LoaderCircle className="size-4 animate-spin" />}
            Přihlásit se
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
