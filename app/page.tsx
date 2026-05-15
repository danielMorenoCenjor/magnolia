import { prisma } from "@/lib/db";
import { VideoCard } from "./components/VideoCard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const videos = await prisma.video.findMany();

  const ranked = videos
    .map((video) => ({ ...video, score: video.upvotes - video.downvotes }))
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
            Ranking de videos de baile latino de bachata. Los mejores artistas y
            performances, votados por la comunidad.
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
                  rank={index + 1}
                  title={video.title}
                  channelTitle={video.channelTitle}
                  thumbnailUrl={video.thumbnailUrl}
                  upvotes={video.upvotes}
                  downvotes={video.downvotes}
                />
              </li>
            ))}
          </ol>
        )}
      </main>

      <footer className="mx-auto max-w-3xl px-4 pb-12 pt-4 text-center text-xs text-zinc-500 sm:px-6 dark:text-zinc-500">
        La votación estará disponible próximamente.
      </footer>
    </div>
  );
}
