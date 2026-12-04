"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { Search, SquarePen } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ThreadFace, ThreadView, lastLine, threadName, timeAgo } from "@/components/Chat";
import { Crest, cn } from "@/components/ui";
import { useStore } from "@/lib/store";

const FILTERS = ["All", "Unread", "Shifts", "Transfers"] as const;

export default function Page() {
  return (
    <Suspense>
      <Messages />
    </Suspense>
  );
}

function Messages() {
  const router = useRouter();
  const params = useSearchParams();
  const { me, threads, hospitals, doctors } = useStore();
  const [open, setOpen] = useState<string | null>(params.get("t"));
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [q, setQ] = useState("");
  const [phone, setPhone] = useState<HTMLElement | null>(null);
  useEffect(() => setPhone(document.getElementById("phone")), []);
  useEffect(() => setOpen(params.get("t")), [params]);

  const mine = threads
    .filter((t) => t.doctorId === me.doctorId)
    .filter((t) => (filter === "Unread" ? t.unreadDoctor > 0 : filter === "Shifts" ? t.kind !== "transfer" : filter === "Transfers" ? t.kind === "transfer" : true))
    .filter((t) => threadName(t, "doctor", hospitals, doctors).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const thread = threads.find((t) => t.id === open);
  const stack = [...new Set(threads.filter((t) => t.doctorId === me.doctorId).map((t) => t.hospitalId))].slice(0, 3).map((id) => hospitals.find((h) => h.id === id)!);

  const go = (id: string | null) => {
    setOpen(id);
    router.replace(id ? `/doctor/messages?t=${id}` : "/doctor/messages", { scroll: false });
  };

  return (
    <LayoutGroup>
      <motion.div animate={{ opacity: thread ? 0 : 1, scale: thread ? 0.97 : 1, filter: thread ? "blur(6px)" : "blur(0px)" }} transition={{ duration: 0.3 }} className="px-4 pt-12 lg:pt-14">
        <div className="flex items-center justify-between px-1">
          <h1 className="text-[32px] font-bold tracking-tightest">Messages</h1>
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2.5">
              {stack.map((h, i) => (
                <motion.span key={h.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.06 }} className="rounded-[14px] ring-2 ring-[#f6f7f7]">
                  <Crest name={h.name} short={h.short} hue={h.hue} size={32} />
                </motion.span>
              ))}
            </div>
            <button aria-label="New message" className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-white shadow-[0_6px_18px_-8px_rgba(10,46,44,.3)]"><SquarePen className="size-[18px]" /></button>
          </div>
        </div>
        <label className="mt-4 flex h-11 items-center gap-2 rounded-full bg-white px-4 shadow-[0_6px_18px_-10px_rgba(10,46,44,.3)]">
          <Search className="size-4 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a conversation" className="h-full flex-1 bg-transparent text-[14.5px] outline-none placeholder:text-muted/70" />
        </label>
        <div className="no-scroll mt-3 flex gap-2 overflow-x-auto">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={cn("relative shrink-0 cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-semibold", filter === f ? "text-white" : "bg-white text-muted ring-1 ring-black/5")}>
              {filter === f && <motion.span layoutId="msg-filter" className="absolute inset-0 rounded-full bg-deep" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
              <span className="relative">{f}</span>
            </button>
          ))}
        </div>

        <ul className="mt-3 pb-6">
          {mine.length === 0 && <p className="py-16 text-center text-sm text-muted">No conversations yet. Accept a shift and the hospital will message you here.</p>}
          {mine.map((t, i) => {
            const last = t.messages[t.messages.length - 1];
            return (
              <motion.li key={t.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.05 }}>
                <button onClick={() => go(t.id)} className="flex w-full cursor-pointer items-center gap-3 rounded-[22px] px-2 py-3 text-left transition hover:bg-white/70 active:scale-[.99]">
                  <motion.span layoutId={open === t.id ? undefined : `face-${t.id}`} transition={{ type: "spring", stiffness: 380, damping: 32 }}>
                    <ThreadFace thread={t} side="doctor" size={50} />
                  </motion.span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className={cn("truncate text-[15.5px]", t.unreadDoctor ? "font-bold" : "font-semibold")}>{threadName(t, "doctor", hospitals, doctors)}</span>
                      <span className="shrink-0 text-[11.5px] text-muted">{timeAgo(t.updatedAt)}</span>
                    </span>
                    <span className="flex items-center justify-between gap-2">
                      <span className={cn("truncate text-[13.5px]", t.unreadDoctor ? "font-semibold text-deep" : "text-muted")}>{last?.from === "doctor" ? "You: " : ""}{lastLine(last)}</span>
                      {t.unreadDoctor > 0 && <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-teal-brand px-1.5 text-[11px] font-bold text-white">{t.unreadDoctor}</span>}
                    </span>
                  </span>
                </button>
              </motion.li>
            );
          })}
        </ul>
      </motion.div>

      {phone &&
        createPortal(
          <AnimatePresence>
            {thread && (
              <motion.div
                key={thread.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                className="absolute inset-0 z-50"
              >
                <ThreadView thread={thread} side="doctor" onBack={() => go(null)} faceLayoutId={`face-${thread.id}`} />
              </motion.div>
            )}
          </AnimatePresence>,
          phone,
        )}
    </LayoutGroup>
  );
}
