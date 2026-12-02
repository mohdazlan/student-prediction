"use client";

import { useEffect, useState } from "react";

export default function Footer() {
  const [lastUpdated, setLastUpdated] = useState<string>("Tiada rekod");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("ipad_last_updated");
      if (raw) {
        const date = new Date(raw);
        if (!isNaN(date.getTime())) {
          setLastUpdated(
            date.toLocaleString("ms-MY", {
              day: "2-digit",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          );
        }
      }
    } catch {
      // localStorage not available
    }
  }, []);

  return (
    <footer className="border-t border-gray-200 mt-auto py-4 text-center text-xs text-gray-400">
      <p>
        iPAD Dashboard v1.0&nbsp;&nbsp;|&nbsp;&nbsp;Program DIT Trek SAD&nbsp;&nbsp;|&nbsp;&nbsp;
        © 2026 Politeknik Malaysia
      </p>
      <p className="mt-0.5">
        Kemaskini terakhir: <span className="font-medium">{lastUpdated}</span>
      </p>
    </footer>
  );
}
