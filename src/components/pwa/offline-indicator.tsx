"use client";

import { useOnlineStatus } from "@/hooks/use-online-status";
import { Alert, AlertDescription } from "../ui/alert";
import { WifiOff } from "lucide-react";

export function OfflineIndicator() {
    const isOnline = useOnlineStatus();

    if (isOnline) return null;

    return (
        <Alert variant="destructive" className="rounded-none border-x-0 shrink-0">
            <WifiOff />
            <AlertDescription>
                Pravděpodobně nejste připojení k internetu.
            </AlertDescription>
        </Alert>
    )
}