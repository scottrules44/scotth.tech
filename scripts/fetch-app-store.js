// Pulls each app's icon, screenshots, genre, rating and store link from the
// public App Store lookup API into src/pages/Apps/appStore.json, which the
// Apps page reads. Run it again whenever a listing changes:
//
//   npm run apps:refresh
//
// Apps are matched by "appStoreId" in src/pages/Apps/Apps.json.
const fs = require('fs');
const path = require('path');

const APPS = path.join(__dirname, '../src/pages/Apps/Apps.json');
const OUT = path.join(__dirname, '../src/pages/Apps/appStore.json');

// Bigger, sharper images than the lookup's default sizes.
const resize = (url, size) => url && url.replace(/\/[^/]+\.(jpg|png|webp)$/i, `/${size}.$1`);

function summarize(text) {
  // First paragraph, trimmed to a couple of sentences.
  const first = (text || '').split(/\n\s*\n/)[0].replace(/\s+/g, ' ').trim();
  const sentences = first.match(/[^.!?]+[.!?]+/g) || [first];
  let out = '';
  for (const s of sentences) {
    if ((out + s).length > 220) break;
    out += s;
  }
  return (out || first.slice(0, 220)).trim();
}

async function main() {
  const { data } = JSON.parse(fs.readFileSync(APPS, 'utf8'));
  const ids = data.map((a) => a.appStoreId).filter(Boolean);
  const res = await fetch(`https://itunes.apple.com/lookup?id=${ids.join(',')}&country=us`);
  if (!res.ok) throw new Error(`App Store lookup failed: ${res.status}`);
  const { results } = await res.json();

  const out = {};
  for (const r of results) {
    const platforms = new Set();
    if (r.kind === 'mac-software') platforms.add('Mac');
    else {
      platforms.add('iPhone');
      if ((r.ipadScreenshotUrls || []).length) platforms.add('iPad');
      if ((r.appletvScreenshotUrls || []).length) platforms.add('Apple TV');
      if ((r.supportedDevices || []).some((d) => d.startsWith('Watch'))) platforms.add('Apple Watch');
    }
    out[r.trackId] = {
      name: r.trackName,
      url: r.trackViewUrl.split('?')[0],
      icon: resize(r.artworkUrl512, '256x256bb'),
      genre: r.primaryGenreName,
      price: r.formattedPrice,
      rating: r.userRatingCount ? Math.round(r.averageUserRating * 10) / 10 : null,
      ratingCount: r.userRatingCount || 0,
      version: r.version,
      updated: (r.currentVersionReleaseDate || '').slice(0, 10),
      summary: summarize(r.description),
      platforms: [...platforms],
      screenshots: (r.screenshotUrls || []).slice(0, 4).map((u) => resize(u, '460x0w')),
      ipadScreenshots: (r.ipadScreenshotUrls || []).slice(0, 3).map((u) => resize(u, '640x0w')),
    };
  }

  const missing = ids.filter((id) => !out[id]);
  fs.writeFileSync(OUT, JSON.stringify({ fetched: new Date().toISOString().slice(0, 10), apps: out }, null, 2) + '\n');
  console.log(`Saved ${Object.keys(out).length} apps to ${path.relative(process.cwd(), OUT)}`);
  if (missing.length) console.log(`Not found in the US store (using Apps.json only): ${missing.join(', ')}`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
