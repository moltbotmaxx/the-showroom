import { XMLParser } from "fast-xml-parser";
import YouTubeEmbed from "./YouTubeEmbed";

type YouTubeVideo = {
  id: string;
  title: string;
  url: string;
  thumbnail: string;
  published: string;
  views?: number;
};

const CHANNEL_ID = "UCc5L6GIs7KoR6Qud6LqxzaQ";
const CHANNEL_URL = "https://www.youtube.com/@theshowroomcr";
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;

const fallbackVideos: YouTubeVideo[] = [
  {
    id: "tFxHhgZwyJ4",
    title: "SHOWROOM ep Especial Part 2",
    url: "https://www.youtube.com/watch?v=tFxHhgZwyJ4",
    thumbnail: "https://i1.ytimg.com/vi/tFxHhgZwyJ4/hqdefault.jpg",
    published: "2026-05-09T18:20:47+00:00",
  },
  {
    id: "LI50ST6b6ns",
    title: "SHOWROOM ep #4 / Especial Part 1",
    url: "https://www.youtube.com/watch?v=LI50ST6b6ns",
    thumbnail: "https://i1.ytimg.com/vi/LI50ST6b6ns/hqdefault.jpg",
    published: "2026-05-02T05:18:37+00:00",
  },
  {
    id: "Igoaa3lawcg",
    title: "SHOWROOM ep #3",
    url: "https://www.youtube.com/watch?v=Igoaa3lawcg",
    thumbnail: "https://i2.ytimg.com/vi/Igoaa3lawcg/hqdefault.jpg",
    published: "2026-04-05T16:14:42+00:00",
  },
  {
    id: "ATYvrT9Przs",
    title: "THE SHOWROOM x COMICQUEANDO ep #1",
    url: "https://www.youtube.com/watch?v=ATYvrT9Przs",
    thumbnail: "https://i2.ytimg.com/vi/ATYvrT9Przs/hqdefault.jpg",
    published: "2026-02-22T23:10:54+00:00",
  },
];

function normalizeEntries(entries: unknown): YouTubeVideo[] {
  const list = Array.isArray(entries) ? entries : entries ? [entries] : [];

  return list
    .map((entry: any) => {
      const mediaGroup = entry["media:group"] || {};
      const community = mediaGroup["media:community"] || {};
      const stats = community["media:statistics"] || {};
      const url = entry.link?.href || `https://www.youtube.com/watch?v=${entry["yt:videoId"]}`;

      return {
        id: entry["yt:videoId"],
        title: String(entry.title || mediaGroup["media:title"] || "Video de The Showroom"),
        url,
        thumbnail: mediaGroup["media:thumbnail"]?.url || `https://i.ytimg.com/vi/${entry["yt:videoId"]}/hqdefault.jpg`,
        published: entry.published || "",
        views: Number(stats.views) || undefined,
      };
    })
    .filter((video) => video.id && video.url.includes("watch?v="));
}

async function getChannelVideos() {
  try {
    const response = await fetch(FEED_URL, { cache: "force-cache" });

    if (!response.ok) {
      throw new Error(`YouTube feed responded ${response.status}`);
    }

    const xml = await response.text();
    const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "" });
    const feed = parser.parse(xml);
    const videos = normalizeEntries(feed.feed?.entry).slice(0, 4);

    return videos.length > 0 ? videos : fallbackVideos;
  } catch {
    return fallbackVideos;
  }
}

function formatDate(value: string) {
  if (!value) return "";

  return new Intl.DateTimeFormat("es-CR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function formatViews(value?: number) {
  if (!value) return "";

  return new Intl.NumberFormat("es-CR", {
    notation: value >= 1000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(value);
}

export default async function YouTubeSection() {
  const videos = await getChannelVideos();
  const [featured, ...rest] = videos;

  if (!featured) return null;

  return (
    <section className="showroom-section showroom-section--youtube" aria-label="Canal oficial de YouTube">
      <div className="youtube-section__header">
        <div className="section-heading">
          <p>CANAL OFICIAL</p>
          <h2>Últimas transmisiones de The Showroom.</h2>
        </div>
        <a href={CHANNEL_URL} target="_blank" rel="noreferrer" className="youtube-section__link">
          Ver canal
        </a>
      </div>

      <div className="youtube-stage">
        <article className="youtube-feature">
          <YouTubeEmbed videoId={featured.id} title={featured.title} />
          <div className="youtube-feature__copy">
            <p>Ahora en YouTube</p>
            <h3>{featured.title}</h3>
            <span>{formatDate(featured.published)}</span>
          </div>
        </article>

        <div className="youtube-list" aria-label="Más videos del canal">
          {rest.map((video, index) => (
            <a
              href={video.url}
              target="_blank"
              rel="noreferrer"
              className="youtube-card"
              key={video.id}
            >
              <div className="youtube-card__thumb">
                <img src={video.thumbnail} alt="" loading="lazy" />
                <span aria-hidden="true">▶</span>
              </div>
              <div className="youtube-card__copy">
                <span>0{index + 2}</span>
                <h3>{video.title}</h3>
                <p>
                  {formatDate(video.published)}
                  {video.views ? ` · ${formatViews(video.views)} vistas` : ""}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
