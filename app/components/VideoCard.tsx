import Image from "next/image";
import { VoteButtons } from "./VoteButtons";
import type { VoteDirection } from "@/app/actions/vote";

type VideoCardProps = {
  id: string;
  rank: number;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  upvotes: number;
  downvotes: number;
  myVote: VoteDirection | null;
};

export function VideoCard({
  id,
  rank,
  title,
  channelTitle,
  thumbnailUrl,
  upvotes,
  downvotes,
  myVote,
}: VideoCardProps) {
  const score = upvotes - downvotes;

  return (
    <article className="flex flex-col sm:flex-row gap-4 items-stretch rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-center min-w-12 sm:w-14">
        <span className="text-3xl sm:text-4xl font-bold tabular-nums text-zinc-400 dark:text-zinc-500">
          #{rank}
        </span>
      </div>

      <div className="relative w-full sm:w-56 aspect-video overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800">
        <Image
          src={thumbnailUrl}
          alt={`Thumbnail de ${title}`}
          fill
          sizes="(max-width: 640px) 100vw, 224px"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold leading-snug text-zinc-900 dark:text-zinc-50 line-clamp-2">
            {title}
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {channelTitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <VoteButtons
            videoId={id}
            upvotes={upvotes}
            downvotes={downvotes}
            myVote={myVote}
          />
          <span className="ml-auto rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            Score: <span className="tabular-nums">{score}</span>
          </span>
        </div>
      </div>
    </article>
  );
}
