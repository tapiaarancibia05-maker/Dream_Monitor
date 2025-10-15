"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { MainLayout } from "@/components/main-layout";

interface ProtectedLayoutProps {
  children: React.ReactNode;
}

export function ProtectedLayout({ children }: ProtectedLayoutProps) {
  return (
    <ProtectedRoute>
      <MainLayout>{children}</MainLayout>
    </ProtectedRoute>
  );
}

