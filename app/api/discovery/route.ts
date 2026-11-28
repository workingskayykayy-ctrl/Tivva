import { NextRequest, NextResponse } from "next/server";

export const revalidate = 86400;

const categories = [
  { key: "animals", label: "Animals", category: "animals" },
  { key: "food", label: "Food", category: "food" },
  { key: "travel", label: "Travel", category: "travel" },
  { key: "music", label: "Music", category: "music" },
  { key: "sports", label: "Sports", category: "sports" },
  { key: "fashion", label: "Fashion", category: "fashion" },
  { key: "nature", label: "Nature", category: "nature" },
  { key: "comedy", label: "Comedy", category: "people", q: "funny comedy" }
] as const;

type PixabayVideo = {
  id: number;
  pageURL: string;
  tags: string;
  duration: number;
  user: string;
  videos: Record<string, { url: string; width: number; height: number; thumbnail: string }>;
};

function chooseVideoFile(files: PixabayVideo["videos"]) {
  const options = Object.values(files).filter((file) => file?.url && file.width > 0 && file.height > 0);
  options.sort((a, b) => {
    const score = (file: typeof a) => {
      const portraitBonus = file.height > file.width ? 1000 : 0;
      const quality = Math.min(file.width * file.height / 10000, 300);
      return portraitBonus + quality;
    };
    return score(b) - score(a);
  });
  return options[0] ?? null;
}

export async function GET(_request: NextRequest) {
  const apiKey = process.env.PIXABAY_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Tivva's starter video library is waiting for its Pixabay API key.", needsApiKey: true, videos: [] },
      { status: 503 }
    );
  }

  try {
    const page = (Math.floor(Date.now() / 86400000) % 10) + 1;
    const responses = await Promise.all(categories.map(async (category) => {
      const params = new URLSearchParams({
        key: apiKey,
        category: category.category,
        safesearch: "true",
        order: "popular",
        per_page: "8",
        page: String(page)
      });
      if ("q" in category) params.set("q", category.q);
      const response = await fetch(`https://pixabay.com/api/videos/?${params.toString()}`, {
        next: { revalidate: 86400 }
      });
      if (!response.ok) throw new Error("The starter video library could not be reached.");
      const data = await response.json() as { hits?: PixabayVideo[] };
      return (data.hits ?? []).flatMap((hit) => {
        const file = chooseVideoFile(hit.videos ?? {});
        if (!file) return [];
        return [{
          id: `pixabay-${hit.id}`,
          videoUrl: file.url,
          posterUrl: file.thumbnail,
          sourceUrl: hit.pageURL,
          sourceName: "Pixabay",
          creator: (hit.user || "Pixabay creator").toLowerCase().replace(/[^a-z0-9_]+/g, "."),
          name: hit.user || "Pixabay Creator",
          caption: hit.tags ? hit.tags.split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 5).join(" · ") : `Discover ${category.label.toLowerCase()} on Tivva`,
          tags: `#Tivva #${category.label.replace(/[^a-z0-9]/gi, "")} #Discover`,
          likes: "—",
          comments: "—",
          color: "ocean",
          initials: (hit.user || "PC").split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase(),
          sound: `Video by ${hit.user || "Pixabay creator"} · Pixabay`,
          category: category.label
        }];
      });
    }));
    const videos = responses.flat().sort(() => Math.random() - 0.5);
    return NextResponse.json({ videos, source: "Pixabay" }, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600" }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The starter video library is temporarily unavailable.";
    return NextResponse.json({ error: message, videos: [] }, { status: 502 });
  }
}
