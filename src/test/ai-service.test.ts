import { afterEach, describe, expect, it, vi } from "vitest";

import { AIError, DEFAULT_SETTINGS, generate, isConfigured, type AISettings } from "@/lib/ai/service";

const connected: AISettings = { ...DEFAULT_SETTINGS, apiKey: "test-key" };
const messages = [{ role: "user" as const, content: "Hello" }];

afterEach(() => vi.unstubAllGlobals());

describe("AI service", () => {
  it("refuses to generate without an API connection and never calls the network", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect(isConfigured(DEFAULT_SETTINGS)).toBe(false);
    await expect(generate(DEFAULT_SETTINGS, messages)).rejects.toMatchObject({ kind: "not-configured" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns the provider's reply and sends the user's key", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ choices: [{ message: { content: " Real reply " } }] }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(generate(connected, messages)).resolves.toBe("Real reply");
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.openai.com/v1/chat/completions");
    expect(init.headers).toMatchObject({ Authorization: "Bearer test-key" });
  });

  it("reports a rejected key as an auth error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: { message: "bad key" } }), { status: 401 })),
    );

    const error = await generate(connected, messages).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AIError);
    expect(error).toMatchObject({ kind: "auth" });
  });
});
