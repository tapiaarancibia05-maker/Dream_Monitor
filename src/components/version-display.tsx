"use client";

import { useEffect, useState } from 'react';

export function VersionDisplay() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="p-4 group-data-[collapsible=icon]:hidden text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 group-data-[collapsible=icon]:hidden text-sm text-muted-foreground">
      <div className="flex items-center justify-center w-full">
        <span className="text-xs font-medium text-center">Dream Monitor v1.5</span>
      </div>
    </div>
  );
}
