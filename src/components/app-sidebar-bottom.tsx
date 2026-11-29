import Link from "next/link";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "./ui/sidebar";
import { usePathname } from "next/navigation";
import { LogoutButton } from "./auth/logout-button";

export function AppSidebarBottom() {
    const pathname = usePathname();

    return (
        <SidebarMenu>
          <SidebarMenuItem className="mb-2">
            <SidebarMenuButton
              render={<Link href="/settings" />}
              isActive={pathname === "/settings"}
            >
              <span>Nastavení</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <LogoutButton />
        </SidebarMenu>
    )
}