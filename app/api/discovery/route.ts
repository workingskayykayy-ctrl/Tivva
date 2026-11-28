import { NextResponse } from "next/server";

export const revalidate = 21600;

const searches = [
  { category: "Animals", query: "filetype:video animals OR wildlife OR puppies OR kittens" },
  { category: "Food", query: "filetype:video cooking OR food OR baking" },
  { category: "Nature", query: "filetype:video nature OR ocean OR waterfall OR birds" },
  { category: "Travel", query: "filetype:video landscape OR travel OR city" },
  { category: "Sports", query: "filetype:video sports OR football OR basketball" },
  { category: "Music", query: "filetype:video music performance OR dance" }
];

type ExtValue = { value?: string };
type CommonsPage = {
  pageid: number;
  title: string;
  imageinfo?: Array<{
    url?: string;
    descriptionurl?: string;
    mime?: string;
    width?: number;
    height?: number;
    extmetadata?: Record<string, ExtValue>;
  }>;
};

function plain(value?: string) {
  return (value ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
}

function reusableLicense(metadata: Record<string, ExtValue>) {
  const short = plain(metadata.LicenseShortName?.value).toLowerCase();
  const url = plain(metadata.LicenseUrl?.value);
  const allowed = /^(cc0|public domain|cc by 4\.0|cc by-sa 4\.0|cc by 3\.0|cc by-sa 3\.0)/.test(short);
  const restricted = /non.?commercial|no.?derivatives|nc-sa|nc-nd|nd/.test(short);
  return allowed && !restricted && Boolean(url);
}

export async function GET() {
  try {
    const results = await Promise.all(searches.map(async ({ category, query }) => {
      const params = new URLSearchParams({
        action: "query",
        format: "json",
        formatversion: "2",
        generator: "search",
        gsrnamespace: "6",
        gsrlimit: "12",
        gsrsearch: query,
        prop: "imageinfo",
        iiprop: "url|mime|size|extmetadata"
      });
      const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`, {
        headers: { "User-Agent": "TivvaDiscovery/1.0 (https://tivva-amcr.vercel.app; contact: support@tivva-amcr.vercel.app)" },
        next: { revalidate: 21600 }
      });
      if (!response.ok) throw new Error("Wikimedia Commons discovery is temporarily unavailable.");
      const payload = await response.json() as { query?: { pages?: CommonsPage[] } };
      return (payload.query?.pages ?? []).flatMap((page) => {
        const info = page.imageinfo?.[0];
        const meta = info?.extmetadata ?? {};
        if (!info?.url || !info.mime?.startsWith("video/") || !reusableLicense(meta)) return [];
        const license = plain(meta.LicenseShortName?.value);
        const author = plain(meta.Artist?.value || meta.Credit?.value || "Wikimedia Commons contributor");
        const title = page.title.replace(/^File:/, "").replace(/\.(webm|ogv|ogg|mp4)$/i, "").replace(/[_]+/g, " ");
        return [{
          id: `commons-${page.pageid}`,
          videoUrl: info.url,
          creator: "commons.creator",
          name: author.slice(0, 70),
          caption: title.slice(0, 150),
          tags: `#Tivva #${category} #OpenMedia`,
          likes: "—",
          comments: "—",
          color: "ocean",
          initials: "CC",
          sound: `Open media · ${license}`,
          sourceUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, "_"))}`,
          sourceCredit: author,
          license,
          licenseUrl: plain(meta.LicenseUrl?.value),
          category,
          mime: info.mime
        }];
      });
    }));
    const unique = new Map<string, (typeof results)[number][number]>();
    for (const item of results.flat()) unique.set(item.id, item);
    const videos = [...unique.values()].sort(() => Math.random() - 0.5);
    return NextResponse.json({ videos, source: "Wikimedia Commons", refreshedEveryHours: 6 }, {
      headers: { "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=3600" }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The discovery library is temporarily unavailable.";
    return NextResponse.json({ error: message, videos: [] }, { status: 502 });
  }
}
