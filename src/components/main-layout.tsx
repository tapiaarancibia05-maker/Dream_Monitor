
"use client";

import Link from "next/link";
import { VersionDisplay } from "@/components/version-display";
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
import { Network, Home as HomeIcon, Battery, AirVent, ScrollText, Shield, Thermometer, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function MainLayout({ children }: { children: React.ReactNode }) {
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
              <SidebarMenuButton tooltip="Dashboard" asChild>
                <Link href="/">
                  <HomeIcon />
                  Dashboard
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="UPS Status" asChild>
                <Link href="/ups-status">
                  <Battery />
                  UPS Status
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Network" asChild>
                <Link href="/network">
                  <Network />
                  Network
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="HVAC" asChild>
                <Link href="/hvac">
                  <AirVent />
                  HVAC
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Environment" asChild>
                <Link href="/environment">
                  <Thermometer />
                  Environment
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Access Log" asChild>
                <Link href="/access-log">
                  <ScrollText />
                  Access Log
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Access SDN-Lite" asChild>
                <Link href="#">
                  <Shield />
                  Access SDN-Lite
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Zabbix" asChild>
                <Link href="/zabbix">
                  <Shield />
                  Zabbix
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <div className="flex-1" />
          <VersionDisplay />
        </SidebarContent>
        <SidebarFooter>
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
