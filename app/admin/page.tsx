import Link from "next/link";
import { isAuthedAdmin, getAdminToken } from "@/lib/admin-auth";
import {
  loginAction,
  logoutAction,
  addVideoAction,
} from "@/app/actions/admin";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ status?: string; message?: string }>;

export default async function AdminPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { status, message } = await searchParams;
  const tokenConfigured = !!getAdminToken();
  const authed = await isAuthedAdmin();
  const apiKeyConfigured = !!process.env.YOUTUBE_API_KEY;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-6 sm:px-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Magnolia — Admin
            </h1>
            <Link
              href="/"
              className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
            >
              ← Volver al ranking
            </Link>
          </div>
          {authed && (
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Salir
              </button>
            </form>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {message && (
          <div
            role={status === "err" ? "alert" : "status"}
            className={
              "mb-6 rounded-xl border px-4 py-3 text-sm " +
              (status === "err"
                ? "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200"
                : "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200")
            }
          >
            {message}
          </div>
        )}

        {!tokenConfigured && (
          <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
            ADMIN_TOKEN no está configurado en .env. Añádelo y reinicia el
            servidor para poder acceder a esta página.
          </p>
        )}

        {tokenConfigured && !authed && (
          <form
            action={loginAction}
            className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
          >
            <label
              htmlFor="token"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-200"
            >
              Token de administrador
            </label>
            <input
              id="token"
              name="token"
              type="password"
              autoComplete="current-password"
              required
              className="mt-2 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              placeholder="••••••••••••"
            />
            <button
              type="submit"
              className="mt-4 inline-flex items-center justify-center rounded-full bg-zinc-900 px-5 py-2 text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Entrar
            </button>
          </form>
        )}

        {authed && (
          <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              Añadir video al ranking
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Pega la URL pública de un video de YouTube. Se importará título,
              canal y miniatura via YouTube Data API v3.
            </p>

            {!apiKeyConfigured && (
              <p className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
                YOUTUBE_API_KEY no está configurado. Añádelo a .env para poder
                añadir videos.
              </p>
            )}

            <form action={addVideoAction} className="mt-4 flex flex-col gap-3">
              <label htmlFor="url" className="sr-only">
                URL de YouTube
              </label>
              <input
                id="url"
                name="url"
                type="url"
                required
                placeholder="https://www.youtube.com/watch?v=…"
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
              <button
                type="submit"
                disabled={!apiKeyConfigured}
                className="self-start rounded-full bg-zinc-900 px-5 py-2 text-sm font-semibold text-white hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
              >
                Añadir al ranking
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
