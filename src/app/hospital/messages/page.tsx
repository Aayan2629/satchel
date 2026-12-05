"use client";

import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Search } from "lucide-react";
import { useState } from "react";
import { ThreadFace, ThreadView, lastLine, threadName, timeAgo } from "@/components/Chat";
import { Card, Empty, cn } from "@/components/ui";
import { useStore } from "@/lib/store";

const FILTERS = ["All", "Unread", "Shifts", "Transfers"] as const;

export default function HospitalMessages() {
  const { me, threads, hospitals, doctors } = useStore();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [q, setQ] = useState("");
  const list = threads
    .filter((t) => t.hospitalId === me.hospitalId)
    .filter((t) => (filter === "Unread" ? t.unreadHospital > 0 : filter === "Shifts" ? t.kind !== "transfer" : filter === "Transfers" ? t.kind === "transfer" : true))
    .filter((t) => threadName(t, "hospital", hospitals, doctors).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const [picked, setPicked] = useState<string | null>(null);
  const open = list.find((t) => t.id === picked) ?? list[0];

  return (
    <div className="grid gap-4 lg:h-[calc(100dvh-130px)] lg:grid-cols-[360px_1fr]">
      <Card className="flex min-h-0 flex-col p-3">
        <label className="flex h-11 items-center gap-2 rounded-full bg-white px-4 ring-1 ring-black/5">
          <Search className="size-4 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a conversation" className="h-full flex-1 bg-transparent text-sm outline-none" />
        </label>
        <div className="mt-3 flex gap-1.5">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={cn("relative cursor-pointer rounded-full px-3 py-1.5 text-[12.5px] font-semibold", filter === f ? "text-white" : "text-muted hover:text-night")}>
              {filter === f && <motion.span layoutId="hmsg-filter" className="absolute inset-0 rounded-full bg-night" />}
              <span className="relative">{f}</span>
            </button>
          ))}
        </div>
        <ul className="no-scroll mt-2 min-h-0 flex-1 overflow-y-auto">
          {list.length === 0 && <Empty icon={<MessageCircle className="size-6" />} title="No conversations" text="When a doctor accepts a shift, the chat starts here with their welcome pack." />}
          {list.map((t) => {
            const last = t.messages[t.messages.length - 1];
            return (
              <li key={t.id}>
                <button onClick={() => setPicked(t.id)} className={cn("flex w-full cursor-pointer items-center gap-3 rounded-2xl p-2.5 text-left transition", open?.id === t.id ? "bg-lavender-mist" : "hover:bg-white/70")}>
                  <ThreadFace thread={t} side="hospital" size={44} />
                  <span className="min-w-0 flex-1">
                    <span className="flex justify-between gap-2"><span className={cn("truncate text-[14.5px]", t.unreadHospital ? "font-bold" : "font-semibold")}>{threadName(t, "hospital", hospitals, doctors)}</span><span className="text-[11px] text-muted">{timeAgo(t.updatedAt)}</span></span>
                    <span className="flex justify-between gap-2"><span className={cn("truncate text-[13px]", t.unreadHospital ? "font-semibold text-night" : "text-muted")}>{last?.from === "hospital" ? "You: " : ""}{lastLine(last)}</span>{t.unreadHospital > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-violet px-1.5 text-[11px] font-bold text-white">{t.unreadHospital}</span>}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Card>
      <Card className="min-h-[560px] overflow-hidden p-0">
        <AnimatePresence mode="wait">
          {open ? (
            <motion.div key={open.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="h-full [&>div]:bg-transparent [&>div>div:first-child]:pt-4">
              <ThreadView thread={open} side="hospital" />
            </motion.div>
          ) : (
            <Empty icon={<MessageCircle className="size-6" />} title="Pick a conversation" text="Doctors you've booked and transfers you're receiving." />
          )}
        </AnimatePresence>
      </Card>
    </div>
  );
}
