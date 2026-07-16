"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { logout } from "@/lib/auth";

export default function LogoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const redirect = searchParams.get("redirect") || "/auth/login";

  useEffect(() => {
    const doLogout = async () => {
      try {
        await logout();
      } finally {
        router.replace(redirect);
      }
    };

    doLogout();
  }, [router, redirect]);

  return <p>Đang đăng xuất...</p>;
}
