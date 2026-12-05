"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { Sheet } from "./Sheet";
import { cn } from "./ui";

function ago(iso: string) {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

export function NotificationBell({ to, variant = "sheet", dark = false }: { to: string; variant?: "sheet" | "drawer"; dark?: boolean }) {
  const [open, setOpen] = useState(false);
  const all = useStore((s) => s.notifications);
  const items = all.filter((n) => n.to === to);
  const markRead = useStore((s) => s.markRead);
  const unread = items.filter((n) => !n.read).length;
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label={`Notifications, ${unread} unread`}
        className={cn("relative flex size-10 cursor-pointer items-center justify-center rounded-full transition", dark ? "bg-white/15 text-white hover:bg-white/25" : "bg-slate-100 text-night hover:bg-slate-200")}
      >
        <Bell className="size-[18px]" />
        {unread > 0 && <span className="absolute -top-0.5 -right-0.5 flex min-w-[18px] items-center justify-center rounded-full bg-bad px-1 text-[10px] leading-[18px] font-bold text-white ring-2 ring-white">{unread}</span>}
      </button>
      <Sheet
        open={open}
        variant={variant}
        onClose={() => {
          setOpen(false);
          markRead(to);
        }}
        title="Notifications"
      >
        {items.length === 0 && <p className="py-10 text-center text-sm text-muted">You&rsquo;re all caught up.</p>}
        <ul className="space-y-2">
          {items.map((n) => (
            <li key={n.id}>
              <Link
                href={n.href ?? "#"}
                onClick={() => {
                  setOpen(false);
                  markRead(to);
                }}
                className={cn("block rounded-2xl p-3.5 transition hover:bg-slate-50", !n.read && "bg-lavender-mist")}
              >
                <p className="text-sm leading-snug">{n.text}</p>
                <p className="mt-1 text-xs text-muted">{ago(n.at)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Sheet>
    </>
  );
}
