
"use client";

import Link from "next/link";
import { VersionDisplay } from "@/components/version-display";
import { useAuth } from "@/contexts/AuthContext";
import { HideIfNoPermission } from "@/components/PermissionGuard";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Network, Home as HomeIcon, Battery, AirVent, ScrollText, Shield, Thermometer, Menu, LogOut, User, Users, Settings, Router } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function MainLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <SidebarProvider>
        <Sidebar collapsible="icon">
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <SidebarMenuButton
              className="!p-0 !h-auto !w-auto"
              tooltip="Dream Monitor"
              asChild
            >
              <Link href="/">
                <Network className="size-12 text-primary" />
              </Link>
            </SidebarMenuButton>
            <h1 className="font-headline text-3xl font-semibold text-primary-foreground group-data-[collapsible=icon]:hidden">
              Dream Monitor
            </h1>
          </div>
          <SidebarTrigger className="ml-auto">
            <Menu />
          </SidebarTrigger>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <HideIfNoPermission permission="dashboard.view">
                <SidebarMenuButton tooltip="Dashboard" asChild>
                  <Link href="/">
                    <HomeIcon />
                    Dashboard
                  </Link>
                </SidebarMenuButton>
              </HideIfNoPermission>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <HideIfNoPermission permission="dashboard.view">
                <SidebarMenuButton tooltip="UPS Status" asChild>
                  <Link href="/ups-status">
                    <Battery />
                    UPS Status
                  </Link>
                </SidebarMenuButton>
              </HideIfNoPermission>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <HideIfNoPermission permission="dashboard.view">
                <SidebarMenuButton tooltip="Network" asChild>
                  <Link href="/network">
                    <Network />
                    Network
                  </Link>
                </SidebarMenuButton>
              </HideIfNoPermission>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <HideIfNoPermission permission="dashboard.view">
                <SidebarMenuButton tooltip="HVAC" asChild>
                  <Link href="/hvac">
                    <AirVent />
                    HVAC
                  </Link>
                </SidebarMenuButton>
              </HideIfNoPermission>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <HideIfNoPermission permission="dashboard.view">
                <SidebarMenuButton tooltip="Environment" asChild>
                  <Link href="/environment">
                    <Thermometer />
                    Environment
                  </Link>
                </SidebarMenuButton>
              </HideIfNoPermission>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <HideIfNoPermission permission="logs.view">
                <SidebarMenuButton tooltip="Access Log" asChild>
                  <Link href="/access-log">
                    <ScrollText />
                    Access Log
                  </Link>
                </SidebarMenuButton>
              </HideIfNoPermission>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <HideIfNoPermission permission="network.view">
                <SidebarMenuButton tooltip="Access SDN-Lite" asChild>
                  <Link href="/sdn-lite">
                    <Router />
                    Access SDN-Lite
                  </Link>
                </SidebarMenuButton>
              </HideIfNoPermission>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <HideIfNoPermission permission="zabbix.view">
                <SidebarMenuButton tooltip="Zabbix" asChild>
                  <Link href="/zabbix">
                    <Shield />
                    Zabbix
                  </Link>
                </SidebarMenuButton>
              </HideIfNoPermission>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <HideIfNoPermission permission="users.view">
                <SidebarMenuButton tooltip="User Management" asChild>
                  <Link href="/user-management">
                    <Users />
                    User Management
                  </Link>
                </SidebarMenuButton>
              </HideIfNoPermission>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <HideIfNoPermission permission="settings.view">
                <SidebarMenuButton tooltip="Settings" asChild>
                  <Link href="/settings">
                    <Settings />
                    Settings
                  </Link>
                </SidebarMenuButton>
              </HideIfNoPermission>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <div className="p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm text-slate-300 pl-2">
              <User className="h-4 w-4" />
              <span className="group-data-[collapsible=icon]:hidden">
                {user}
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              className="w-full justify-start text-slate-300 hover:text-white hover:bg-slate-700 pl-2"
            >
              <LogOut className="h-4 w-4 mr-2" />
              <span className="group-data-[collapsible=icon]:hidden">
                Cerrar Sesión
              </span>
            </Button>
            <div className="pt-2">
              <VersionDisplay />
            </div>
          </div>
        </SidebarFooter>
      </Sidebar>
      <main className="flex min-h-screen flex-col gap-6 p-4 md:p-8 pt-6">
        <SidebarInset>
          {children}
        </SidebarInset>
      </main>
    </SidebarProvider>
  );
}
