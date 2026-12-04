import Link from "next/link";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
} from "./ui/sidebar";
import { ConversationList } from "./chat/conversation-list";
import { AppSidebarNavigation } from "./app-sidebar-navigation";
import { AppSidebarBottom } from "./app-sidebar-bottom";
import { Suspense } from "react";
import { Button } from "./ui/button";
import { MessageCirclePlus } from "lucide-react";

export function AppSidebar() {
  return (
    <Sidebar collapsible="offcanvas">
      <SidebarHeader className="h-16 justify-center border-b px-4 text-base font-semibold text-foreground">Personal AI</SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <Button variant="dark" className="w-full" render={<Link href="/" />} nativeButton={false}>
              <MessageCirclePlus />
              Nová konverzace
            </Button>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Navigace</SidebarGroupLabel>
          <SidebarGroupContent>
            <Suspense>
              <AppSidebarNavigation />
            </Suspense>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Konverzace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <Suspense>
                <ConversationList />
              </Suspense>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <Suspense>
          <AppSidebarBottom />
        </Suspense>
      </SidebarFooter>
    </Sidebar>
  );
}
