export type YouTubeVideoMeta = {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
};

export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase().replace(/^www\./, "");

  if (host === "youtu.be") {
    const id = url.pathname.slice(1).split("/")[0];
    return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
  }

  if (host === "youtube.com" || host === "m.youtube.com") {
    const v = url.searchParams.get("v");
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;

    const segments = url.pathname.split("/").filter(Boolean);
    if (
      segments.length >= 2 &&
      (segments[0] === "embed" ||
        segments[0] === "shorts" ||
        segments[0] === "live" ||
        segments[0] === "v")
    ) {
      const id = segments[1];
      if (/^[a-zA-Z0-9_-]{11}$/.test(id)) return id;
    }
  }

  return null;
}

export async function fetchYouTubeVideo(
  videoId: string,
  apiKey: string,
): Promise<YouTubeVideoMeta | null> {
  const url = new URL("https://www.googleapis.com/youtube/v3/videos");
  url.searchParams.set("id", videoId);
  url.searchParams.set("key", apiKey);
  url.searchParams.set("part", "snippet");

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(
      `YouTube API ${res.status}: ${body.slice(0, 200)}`,
    );
  }

  const data = (await res.json()) as {
    items?: Array<{
      snippet?: {
        title?: string;
        channelTitle?: string;
        thumbnails?: Record<string, { url?: string } | undefined>;
      };
    }>;
  };

  const item = data.items?.[0];
  if (!item?.snippet) return null;

  const { title, channelTitle, thumbnails } = item.snippet;
  const thumb =
    thumbnails?.maxres?.url ??
    thumbnails?.standard?.url ??
    thumbnails?.high?.url ??
    thumbnails?.medium?.url ??
    thumbnails?.default?.url ??
    `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

  if (!title || !channelTitle) return null;

  return {
    videoId,
    title,
    channelTitle,
    thumbnailUrl: thumb,
  };
}
