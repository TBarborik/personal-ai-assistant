import { AppSidebar } from "../app-sidebar";
import { OfflineIndicator } from "../pwa/offline-indicator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "../ui/sidebar";

type ChatLayoutProps = React.PropsWithChildren<{
    actions?: React.ReactNode
}>;

export function ChatLayout({children, actions}: ChatLayoutProps) {
    return (
        <SidebarProvider className="h-dvh min-h-0 overflow-hidden">
            <AppSidebar />
            <SidebarInset className="min-w-0 min-h-0 h-dvh overflow-hidden pt-safe pb-safe">
                <header className="flex h-16 shrink-0 items-center gap-3 border-b bg-background px-4 md:px-6">
                    <SidebarTrigger />
                    <div className="ml-auto">
                        {actions}
                    </div>
                </header>
                <OfflineIndicator />
                <main className="flex min-h-0 flex-1 items-center flex-col overflow-hidden">
                    {children}
                </main>
            </SidebarInset>
        </SidebarProvider>
    )
}