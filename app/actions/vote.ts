"use server";

import { randomUUID } from "crypto";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";

const COOKIE_NAME = "voter_id";
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export type VoteDirection = "up" | "down";

async function getOrCreateVoterId(): Promise<string> {
  const store = await cookies();
  const existing = store.get(COOKIE_NAME)?.value;
  if (existing) return existing;

  const id = randomUUID();
  store.set(COOKIE_NAME, id, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: COOKIE_MAX_AGE_SECONDS,
    path: "/",
  });
  return id;
}

export async function vote(videoId: string, direction: VoteDirection) {
  const voterId = await getOrCreateVoterId();
  const wantDir = direction === "up" ? 1 : -1;

  await prisma.$transaction(async (tx) => {
    const existing = await tx.vote.findUnique({
      where: { videoId_cookieId: { videoId, cookieId: voterId } },
    });

    if (!existing) {
      await tx.vote.create({
        data: { videoId, cookieId: voterId, direction: wantDir },
      });
      await tx.video.update({
        where: { id: videoId },
        data:
          wantDir === 1
            ? { upvotes: { increment: 1 } }
            : { downvotes: { increment: 1 } },
      });
      return;
    }

    if (existing.direction === wantDir) {
      await tx.vote.delete({ where: { id: existing.id } });
      await tx.video.update({
        where: { id: videoId },
        data:
          wantDir === 1
            ? { upvotes: { decrement: 1 } }
            : { downvotes: { decrement: 1 } },
      });
      return;
    }

    await tx.vote.update({
      where: { id: existing.id },
      data: { direction: wantDir },
    });
    await tx.video.update({
      where: { id: videoId },
      data:
        wantDir === 1
          ? { upvotes: { increment: 1 }, downvotes: { decrement: 1 } }
          : { upvotes: { decrement: 1 }, downvotes: { increment: 1 } },
    });
  });

  revalidatePath("/");
}
