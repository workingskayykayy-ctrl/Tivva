import { NextRequest, NextResponse } from "next/server";

function youtubeId(input: string) {
  try {
    const url = new URL(input);
    if (url.hostname.includes("youtu.be")) return url.pathname.split("/").filter(Boolean)[0] ?? null;
    if (url.hostname.includes("youtube.com")) {
      if (url.pathname === "/watch") return url.searchParams.get("v");
      const parts = url.pathname.split("/").filter(Boolean);
      if (["shorts", "embed", "live"].includes(parts[0] ?? "")) return parts[1] ?? null;
    }
  } catch { return null; }
  return null;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const submittedUrl = typeof body?.url === "string" ? body.url.trim() : "";
    const parsed = new URL(submittedUrl);
    if (parsed.protocol !== "https:" || !["tiktok.com", "www.tiktok.com", "vm.tiktok.com", "vt.tiktok.com", "youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"].includes(parsed.hostname)) {
      return NextResponse.json({ error: "This source is not supported for in-app playback yet. Open the original link instead." }, { status: 400 });
    }

    const ytId = youtubeId(submittedUrl);
    if (ytId && /^[A-Za-z0-9_-]{6,20}$/.test(ytId)) {
      return NextResponse.json({ provider: "YouTube", embedUrl: `https://www.youtube-nocookie.com/embed/${ytId}?playsinline=1&rel=0` });
    }

    let canonicalUrl = submittedUrl;
    if (parsed.hostname === "vm.tiktok.com" || parsed.hostname === "vt.tiktok.com") {
      const resolved = await fetch(submittedUrl, { redirect: "follow", headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(8000) });
      const finalUrl = new URL(resolved.url || submittedUrl);
      if (finalUrl.protocol !== "https:" || !["tiktok.com", "www.tiktok.com"].includes(finalUrl.hostname)) {
        throw new Error("This shortened link did not resolve to a TikTok video.");
      }
      canonicalUrl = finalUrl.toString();
    }
    const oembed = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(canonicalUrl)}`, {
      headers: { "User-Agent": "Mozilla/5.0" },
      signal: AbortSignal.timeout(10000),
      cache: "no-store"
    });
    if (!oembed.ok) throw new Error("TikTok could not provide an embeddable player for this link.");
    const data = await oembed.json();
    const playerSrc = typeof data?.html === "string" ? data.html.match(/src=["']([^"']*tiktok\.com\/player\/v1\/[^"']+)["']/i)?.[1] : null;
    if (!playerSrc) throw new Error("This TikTok link does not provide an embeddable video player.");
    const safePlayerUrl = new URL(playerSrc);
    if (safePlayerUrl.hostname !== "www.tiktok.com" && safePlayerUrl.hostname !== "tiktok.com") throw new Error("The video player source could not be verified.");
    safePlayerUrl.searchParams.set("controls", "1");
    safePlayerUrl.searchParams.set("music_info", "1");
    safePlayerUrl.searchParams.set("description", "1");
    return NextResponse.json({ provider: "TikTok", embedUrl: safePlayerUrl.toString() });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load this embedded video.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
