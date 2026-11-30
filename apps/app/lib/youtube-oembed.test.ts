import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { fetchYouTubeOEmbed } = await import("./youtube-oembed");

const respond = (status: number, body: unknown = {}) =>
  vi.fn(() =>
    Promise.resolve(
      new Response(JSON.stringify(body), {
        status,
        headers: { "content-type": "application/json" },
      })
    )
  ) as unknown as typeof fetch;

describe("YouTube oEmbed lookup", () => {
  it("reads title and thumbnail for embeddable videos", async () => {
    const fetcher = respond(200, {
      title: "Aula 1",
      thumbnail_url: "https://i.ytimg.com/vi/AbC123xYz01/hqdefault.jpg",
    });
    await expect(fetchYouTubeOEmbed("AbC123xYz01", fetcher)).resolves.toEqual({
      kind: "found",
      title: "Aula 1",
      thumbnailUrl: "https://i.ytimg.com/vi/AbC123xYz01/hqdefault.jpg",
    });
    const [url] = (fetcher as unknown as ReturnType<typeof vi.fn>).mock
      .calls[0] as [string];
    expect(url).toBe(
      "https://www.youtube.com/oembed?format=json&url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DAbC123xYz01"
    );
  });

  it("maps refusals and failures", async () => {
    await expect(
      fetchYouTubeOEmbed("AbC123xYz01", respond(401))
    ).resolves.toEqual({ kind: "embedding_disabled" });
    for (const status of [400, 403, 404]) {
      await expect(
        fetchYouTubeOEmbed("AbC123xYz01", respond(status))
      ).resolves.toEqual({ kind: "not_found" });
    }
    await expect(
      fetchYouTubeOEmbed("AbC123xYz01", respond(503))
    ).resolves.toEqual({ kind: "unreachable" });
    await expect(
      fetchYouTubeOEmbed("AbC123xYz01", respond(200, { nope: true }))
    ).resolves.toEqual({ kind: "unreachable" });
    await expect(
      fetchYouTubeOEmbed(
        "AbC123xYz01",
        vi.fn(() =>
          Promise.reject(new Error("down"))
        ) as unknown as typeof fetch
      )
    ).resolves.toEqual({ kind: "unreachable" });
  });

  it("never calls YouTube for malformed ids", async () => {
    const fetcher = respond(200);
    await expect(fetchYouTubeOEmbed("../etc", fetcher)).resolves.toEqual({
      kind: "not_found",
    });
    expect(fetcher).not.toHaveBeenCalled();
  });
});
