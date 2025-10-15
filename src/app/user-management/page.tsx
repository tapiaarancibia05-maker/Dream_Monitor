"use client";

import { ProtectedLayout } from "@/components/ProtectedLayout";
import { UserManagementTabs } from "@/components/user-management-tabs";
import { UserProvider } from "@/contexts/UserContext";

export default function UserManagementPage() {
  return (
    <ProtectedLayout>
      <UserProvider>
        <UserManagementTabs />
      </UserProvider>
    </ProtectedLayout>
  );
}
