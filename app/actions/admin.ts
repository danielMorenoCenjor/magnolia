"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_MAX_AGE,
  getAdminToken,
  tokensMatch,
} from "@/lib/admin-auth";
import { extractYouTubeId, fetchYouTubeVideo } from "@/lib/youtube";

function buildRedirect(status: "ok" | "err", message: string) {
  const params = new URLSearchParams({ status, message });
  return `/admin?${params.toString()}`;
}

export async function loginAction(formData: FormData) {
  const token = getAdminToken();
  if (!token) {
    redirect(buildRedirect("err", "ADMIN_TOKEN no configurado en el servidor"));
  }

  const submitted = String(formData.get("token") ?? "");
  if (!tokensMatch(submitted, token)) {
    redirect(buildRedirect("err", "Token incorrecto"));
  }

  const store = await cookies();
  store.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: ADMIN_COOKIE_MAX_AGE,
    path: "/",
  });
  redirect("/admin");
}

export async function logoutAction() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
  redirect("/admin");
}

export async function addVideoAction(formData: FormData) {
  const token = getAdminToken();
  const session = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token || !session || !tokensMatch(session, token)) {
    redirect(buildRedirect("err", "Sesión no autorizada"));
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    redirect(buildRedirect("err", "YOUTUBE_API_KEY no configurado"));
  }

  const raw = String(formData.get("url") ?? "");
  const videoId = extractYouTubeId(raw);
  if (!videoId) {
    redirect(buildRedirect("err", "URL de YouTube no reconocida"));
  }

  const existing = await prisma.video.findUnique({ where: { youtubeId: videoId } });
  if (existing) {
    redirect(buildRedirect("err", `Ya existe en el ranking: "${existing.title}"`));
  }

  let meta;
  try {
    meta = await fetchYouTubeVideo(videoId, apiKey);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error desconocido";
    redirect(buildRedirect("err", `Fallo al consultar YouTube: ${msg}`));
  }

  if (!meta) {
    redirect(buildRedirect("err", "El video no existe o no es público"));
  }

  await prisma.video.create({
    data: {
      youtubeId: meta.videoId,
      title: meta.title,
      channelTitle: meta.channelTitle,
      thumbnailUrl: meta.thumbnailUrl,
    },
  });

  revalidatePath("/");
  redirect(buildRedirect("ok", `Añadido: "${meta.title}"`));
}
