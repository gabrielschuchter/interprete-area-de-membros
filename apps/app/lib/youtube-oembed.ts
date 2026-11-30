import "server-only";

import { z } from "zod";
import type { YouTubeOEmbedOutcome } from "./youtube-verification";

const videoIdPattern = /^[A-Za-z0-9_-]{11}$/;
const TIMEOUT_MS = 5000;

const oembedSchema = z.object({
  title: z.string().min(1).max(500),
  thumbnail_url: z.string().optional(),
});

// YouTube's public oEmbed endpoint needs no API key and answers for public and
// unlisted videos that allow embedding. It answers 401 when the owner disabled
// embedding, and 400/403/404 for private, removed or unknown videos. It does
// not reveal privacy (public vs unlisted) or duration.
export const fetchYouTubeOEmbed = async (
  videoId: string,
  fetcher: typeof fetch = fetch
): Promise<YouTubeOEmbedOutcome> => {
  if (!videoIdPattern.test(videoId)) {
    return { kind: "not_found" };
  }
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const endpoint = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watchUrl)}`;
  let response: Response;
  try {
    response = await fetcher(endpoint, {
      cache: "no-store",
      headers: { accept: "application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    return { kind: "unreachable" };
  }
  if (response.status === 401) {
    return { kind: "embedding_disabled" };
  }
  if ([400, 403, 404].includes(response.status)) {
    return { kind: "not_found" };
  }
  if (!response.ok) {
    return { kind: "unreachable" };
  }
  try {
    const parsed = oembedSchema.safeParse(await response.json());
    if (!parsed.success) {
      return { kind: "unreachable" };
    }
    return {
      kind: "found",
      title: parsed.data.title,
      thumbnailUrl: parsed.data.thumbnail_url ?? null,
    };
  } catch {
    return { kind: "unreachable" };
  }
};
