"use client";

import { useEffect, useState } from "react";
import { refreshToken } from "@/lib/auth";

export default function RefreshPage() {
  const [status, setStatus] = useState("Refreshing...");

  useEffect(() => {
    const run = async () => {
      const success = await refreshToken();
      setStatus(success ? "Refresh thành công" : "Refresh thất bại");
    };

    run();
  }, []);

  return <p>{status}</p>;
}
