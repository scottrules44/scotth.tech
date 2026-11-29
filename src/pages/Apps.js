import React, { useMemo, useState } from 'react';
import AppViewer from "../components/AppViewer";
import Footer from "../components/Footer";
import NavBar from "../components/NavBar";
import apps from "../pages/Apps/Apps.json";
import store from "../pages/Apps/appStore.json";

// Local paths in Apps.json ("/apps/...") live in public/.
const asset = (src) => (src && src.startsWith('/') ? `${process.env.PUBLIC_URL}${src}` : src);

/** Apps.json (hand-written) merged with what the App Store says about each app. */
function mergeApp(app) {
  const s = store.apps[app.appStoreId] || {};
  return {
    ...app,
    name: app.appName,
    description: app.description || s.summary,
    appStoreLink: app.appStoreLink || s.url,
    icon: asset(app.icon || s.icon),
    genre: app.genre || s.genre,
    price: s.price,
    rating: s.rating,
    ratingCount: s.ratingCount,
    platforms: app.platforms || s.platforms || [],
    screenshots: (app.screenshots || s.screenshots || []).map(asset),
    wideScreenshot: asset(app.wideScreenshot),
  };
}

function AppIcon({ src, name, size = 'h-16 w-16' }) {
  if (!src) {
    return (
      <div className={`${size} rounded-2xl bg-primary-100 dark:bg-primary-600/20 flex items-center justify-center text-2xl font-bold text-primary-600`}>
        {name[0]}
      </div>
    );
  }
  return <img src={src} alt="" loading="lazy" className={`${size} rounded-2xl shadow-sm ring-1 ring-black/5 dark:ring-white/10 object-cover`} />;
}

function Chip({ children, tone = 'gray' }) {
  const tones = {
    gray: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    brand: 'bg-primary-50 text-primary-700 dark:bg-primary-600/20 dark:text-primary-400',
    gold: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

function Stars({ rating, count }) {
  if (!rating) return null;
  return (
    <span className="text-xs text-gray-500 dark:text-gray-400" title={`${rating} out of 5`}>
      <span className="text-amber-500">{'★'.repeat(Math.round(rating))}</span>
      <span className="text-gray-300 dark:text-gray-700">{'★'.repeat(5 - Math.round(rating))}</span>
      {' '}{rating} ({count})
    </span>
  );
}

/** Screenshots in a row that scrolls sideways; portrait and landscape both fit. */
function Screenshots({ urls, name, height = 'h-52' }) {
  if (!urls.length) return null;
  return (
    <div className="-mx-6 px-6 flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-px-6 pb-2 [scrollbar-width:thin]">
      {urls.map((src, i) => (
        <img
          key={src}
          src={src}
          alt={`${name} screenshot ${i + 1}`}
          loading="lazy"
          className={`${height} w-auto shrink-0 snap-start rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-800`}
        />
      ))}
    </div>
  );
}

function Featured({ app }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2c2357] via-[#171230] to-[#0d0a1e] text-white shadow-xl mb-12">
      <div className="absolute -top-24 -left-20 h-72 w-72 rounded-full bg-pink-500/25 blur-3xl" />
      <div className="absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl" />
      <div className="relative grid gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_1.15fr] items-center">
        <div>
          <div className="flex items-center gap-4 mb-5">
            <AppIcon src={app.icon} name={app.name} size="h-20 w-20" />
            <div>
              <div className="flex flex-wrap gap-2 mb-1">
                <Chip tone="gold">New</Chip>
                {app.status && <span className="text-xs font-semibold text-amber-300">{app.status}</span>}
              </div>
              <h2 className="text-3xl font-bold">{app.name}</h2>
              <p className="text-sm text-white/60">{app.genre}</p>
            </div>
          </div>
          <p className="text-white/80 mb-5 leading-relaxed">{app.description}</p>
          <div className="flex flex-wrap gap-2 mb-6">
            {app.platforms.map((p) => (
              <span key={p} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-white/80">{p}</span>
            ))}
          </div>
          <AppViewer googlePlay={app.googlePlayLink} webLink={app.webLink} webLabel={app.webLabel}
            appStore={app.status ? undefined : app.appStoreLink} />
          {app.madeWith && <p className="text-xs text-white/40 mt-4">Built with {app.madeWith}</p>}
        </div>
        <div className="min-w-0">
          {app.wideScreenshot && (
            <img src={app.wideScreenshot} alt={`${app.name} on Apple TV`} className="w-full rounded-2xl shadow-2xl ring-1 ring-white/10 mb-4" />
          )}
          <div className="grid grid-cols-4 gap-3">
            {app.screenshots.slice(0, 4).map((src, i) => (
              <img key={src} src={src} alt={`${app.name} screenshot ${i + 1}`} loading="lazy"
                className="w-full rounded-xl ring-1 ring-white/10" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function AppCard({ app }) {
  return (
    <article className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow flex flex-col min-w-0 overflow-hidden">
      <div className="flex items-start gap-4 mb-4">
        <AppIcon src={app.icon} name={app.name} />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white leading-tight">{app.name}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {[app.genre, app.price].filter(Boolean).join(' · ')}
          </p>
          <Stars rating={app.rating} count={app.ratingCount} />
        </div>
      </div>
      <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{app.description}</p>
      <Screenshots urls={app.screenshots.slice(0, 4)} name={app.name} />
      <div className="flex flex-wrap gap-1.5 mt-3 mb-5">
        {app.platforms.map((p) => <Chip key={p}>{p}</Chip>)}
      </div>
      <div className="mt-auto">
        <AppViewer appStore={app.appStoreLink} googlePlay={app.googlePlayLink} webLink={app.webLink} webLabel={app.webLabel} />
        {app.madeWith && (
          <p className="text-xs text-gray-400 dark:text-gray-600 mt-3">Built with {app.madeWith}</p>
        )}
      </div>
    </article>
  );
}

function Apps() {
  document.title = "Apps – Scott H Tech";
  const all = useMemo(() => apps.data.map(mergeApp), []);
  const featured = all.find((a) => a.featured);
  const rest = all.filter((a) => a !== featured);
  const genres = ['All', ...new Set(rest.map((a) => a.genre).filter(Boolean))];
  const [genre, setGenre] = useState('All');
  const shown = genre === 'All' ? rest : rest.filter((a) => a.genre === genre);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <NavBar />
      <div className="max-w-6xl mx-auto w-full px-4 py-12 flex-1">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Apps</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-10">
          Games and tools I've built for iPhone, iPad, Mac, Apple TV, Android and the web.
        </p>

        {featured && <Featured app={featured} />}

        <div className="flex flex-wrap gap-2 mb-6" role="tablist" aria-label="Filter apps by category">
          {genres.map((g) => (
            <button
              key={g}
              role="tab"
              aria-selected={genre === g}
              onClick={() => setGenre(g)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                genre === g
                  ? 'bg-primary-600 text-white'
                  : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {shown.map((app) => <AppCard key={app.name} app={app} />)}
        </div>

        <p className="text-xs text-gray-400 dark:text-gray-600 mt-8">
          Icons, screenshots and ratings from the App Store, updated {store.fetched}.
        </p>
      </div>
      <Footer />
    </div>
  );
}

export default Apps;
