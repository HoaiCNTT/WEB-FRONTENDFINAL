"use client";

import { useEffect } from "react";
import { requireAdmin } from "@/lib/api/auth";

export default function AdminGuard({ children }) {
  useEffect(() => {
    requireAdmin();
  }, []);

  return children;
}
