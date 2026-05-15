"use client";

import { useTransition } from "react";
import { vote, type VoteDirection } from "@/app/actions/vote";

type VoteButtonsProps = {
  videoId: string;
  upvotes: number;
  downvotes: number;
  myVote: VoteDirection | null;
};

export function VoteButtons({
  videoId,
  upvotes,
  downvotes,
  myVote,
}: VoteButtonsProps) {
  const [pending, startTransition] = useTransition();

  const cast = (direction: VoteDirection) => {
    startTransition(async () => {
      await vote(videoId, direction);
    });
  };

  const upActive = myVote === "up";
  const downActive = myVote === "down";

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-pressed={upActive}
        aria-label={upActive ? "Quitar voto positivo" : "Votar positivo"}
        disabled={pending}
        onClick={() => cast("up")}
        className={[
          "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm font-semibold transition-colors",
          "disabled:cursor-not-allowed disabled:opacity-60",
          upActive
            ? "border-emerald-500 bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
            : "border-zinc-200 bg-white text-zinc-600 hover:border-emerald-400 hover:text-emerald-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-emerald-400 dark:hover:text-emerald-300",
        ].join(" ")}
      >
        <span aria-hidden>👍</span>
        <span className="tabular-nums">{upvotes}</span>
      </button>

      <button
        type="button"
        aria-pressed={downActive}
        aria-label={downActive ? "Quitar voto negativo" : "Votar negativo"}
        disabled={pending}
        onClick={() => cast("down")}
        className={[
          "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm font-semibold transition-colors",
          "disabled:cursor-not-allowed disabled:opacity-60",
          downActive
            ? "border-rose-500 bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
            : "border-zinc-200 bg-white text-zinc-600 hover:border-rose-400 hover:text-rose-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-rose-400 dark:hover:text-rose-300",
        ].join(" ")}
      >
        <span aria-hidden>👎</span>
        <span className="tabular-nums">{downvotes}</span>
      </button>
    </div>
  );
}
