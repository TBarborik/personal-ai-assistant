"use client";

import { authClient } from "@/lib/auth/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "../ui/toast";
import { Button } from "../ui/button";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const { error } = await authClient.signOut();

      if (error) {
        toast.add({
          type: "error",
          description: "Odhlášení se nepodařilo.",
        });

        return;
      }

      router.replace("/login");
      router.refresh();
    } catch {
      toast.add({
        type: "error",
        description: "Odhlášení se nepodařilo.",
      });
    }
  };

  return (
    <Button variant="ghost" className="w-full justify-start" onClick={handleLogout}>
      <LogOut className="size-4" /> Odhlásit se
    </Button>
  );
}
