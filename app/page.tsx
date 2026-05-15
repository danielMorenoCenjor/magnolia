import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { VideoCard } from "./components/VideoCard";
import type { VoteDirection } from "./actions/vote";

export const dynamic = "force-dynamic";

export default async function Home() {
  const voterId = (await cookies()).get("voter_id")?.value ?? null;

  const videos = await prisma.video.findMany({
    include: {
      votes: {
        where: { cookieId: voterId ?? "__no_voter__" },
        take: 1,
      },
    },
  });

  const ranked = videos
    .map((video) => {
      const myVoteDir = video.votes[0]?.direction;
      const myVote: VoteDirection | null =
        myVoteDir === 1 ? "up" : myVoteDir === -1 ? "down" : null;
      return {
        ...video,
        score: video.upvotes - video.downvotes,
        myVote,
      };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.createdAt.getTime() - b.createdAt.getTime();
    });

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Magnolia — Top Bachata
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Ranking de videos de baile latino de bachata. Vota con 👍 o 👎 y haz
            subir o bajar a tus favoritos.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {ranked.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
            Aún no hay videos en el ranking.
          </p>
        ) : (
          <ol className="flex flex-col gap-4">
            {ranked.map((video, index) => (
              <li key={video.id}>
                <VideoCard
                  id={video.id}
                  rank={index + 1}
                  title={video.title}
                  channelTitle={video.channelTitle}
                  thumbnailUrl={video.thumbnailUrl}
                  upvotes={video.upvotes}
                  downvotes={video.downvotes}
                  myVote={video.myVote}
                />
              </li>
            ))}
          </ol>
        )}
      </main>

      <footer className="mx-auto max-w-3xl px-4 pb-12 pt-4 text-center text-xs text-zinc-500 sm:px-6 dark:text-zinc-500">
        Tu voto se guarda anónimamente en una cookie de este navegador.
      </footer>
    </div>
  );
}
