// TypeSonic offline: pages come from the network first, files are kept once fetched.
const PAGES = "pages-v1";
const FILES = "files-v1";
const PAGE_WAIT_MS = 3000;
// Kept code from older versions goes after this long unused by the current one.
const STALE_MS = 7 * 24 * 60 * 60 * 1000;

self.addEventListener("install", (event) => {
  event.waitUntil(saveForOffline().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names.filter((name) => ![PAGES, FILES].includes(name)).map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

// The page reports the files it loaded before this worker was in charge.
self.addEventListener("message", (event) => {
  if (event.data?.type !== "keep") return;
  event.waitUntil(keepAll(event.data.urls.filter(isKept)));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(page(event, url));
  } else if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(kept(request));
  } else if (url.pathname.startsWith("/sounds/") || url.pathname.startsWith("/content/")) {
    event.respondWith(refreshed(event, url));
  } else if (!request.headers.has("RSC")) {
    // Icons and the web manifest. Router requests fail over to a page load.
    event.respondWith(fetch(request).catch(() => caches.match(request).then(orError)));
  }
});

async function saveForOffline() {
  const list = await fetch("/offline.json", { cache: "no-cache" }).then((r) => r.json());
  const code = await savePages(list.pages);
  await keepAll([...code, ...list.files]);
}

/** Saves the pages and returns the code files they use. */
async function savePages(paths) {
  const pages = await caches.open(PAGES);
  const code = new Set();
  await Promise.all(
    paths.map(async (path) => {
      const response = await fetch(path, { cache: "no-cache" }).catch(() => null);
      if (!response?.ok) return;
      for (const url of codeIn(await response.clone().text())) code.add(url);
      await pages.put(path, response);
    })
  );
  return code;
}

async function keepAll(urls) {
  const files = await caches.open(FILES);
  await Promise.all(
    urls.map(async (url) => {
      if (await files.match(url)) return;
      const response = await fetch(url).catch(() => null);
      if (response?.ok) await files.put(url, response);
    })
  );
}

/** Fresh when the network answers in time, else the saved copy. */
async function page(event, url) {
  const saved = caches.open(PAGES).then((pages) => pages.match(url.pathname));
  const network = fetch(event.request).then(async (response) => {
    if (response.ok) {
      const pages = await caches.open(PAGES);
      const html = await response.clone().text();
      await pages.put(url.pathname, response.clone());
      event.waitUntil(renew(html));
    }
    return response;
  });
  const late = new Promise((resolve) => setTimeout(resolve, PAGE_WAIT_MS));
  const first = await Promise.race([network.catch(() => null), late]);
  if (first) return first;
  return (await saved) ?? network.catch(() => Response.error());
}

/** After a new version goes live, saves its code and drops old code nobody used lately. */
async function renew(html) {
  const files = await caches.open(FILES);
  const current = codeIn(html);
  const missing = [];
  for (const url of current) if (!(await files.match(url))) missing.push(url);
  if (missing.length === 0) return;

  const code = await savePages(["/", "/history", "/about"]);
  for (const url of current) code.add(url);
  await keepAll([...code]);
  for (const request of await files.keys()) {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith("/_next/static/") || code.has(pathname)) continue;
    const response = await files.match(request);
    const age = Date.now() - Date.parse(response?.headers.get("date") ?? "");
    if (age > STALE_MS) await files.delete(request);
  }
}

/** Code files never change under the same name. */
async function kept(request) {
  const saved = await caches.match(request);
  if (saved) return saved;
  const response = await fetch(request).catch(() => Response.error());
  if (response.ok) {
    const files = await caches.open(FILES);
    await files.put(request, response.clone());
  }
  return response;
}

/** Sounds and texts: the saved copy right away, updated in the background. */
async function refreshed(event, url) {
  const files = await caches.open(FILES);
  const saved = await files.match(event.request);
  const network = fetch(event.request).then(async (response) => {
    if (response.ok) await files.put(event.request, response.clone());
    return response;
  });
  if (saved) {
    event.waitUntil(network.catch(() => {}));
    return saved;
  }
  return network.catch(() => standIn(files, url));
}

/** Another saved file of the same set of texts, marked so the app doesn't keep it. */
async function standIn(files, url) {
  const set = url.pathname.slice(0, url.pathname.lastIndexOf("/") + 1);
  if (set === "/content/" || !set.startsWith("/content/")) return Response.error();
  const key = (await files.keys()).find((request) => new URL(request.url).pathname.startsWith(set));
  const saved = key && (await files.match(key));
  if (!saved) return Response.error();
  const headers = new Headers(saved.headers);
  headers.set("x-stand-in", "1");
  return new Response(saved.body, { status: 200, headers });
}

function codeIn(html) {
  return new Set(html.match(/\/_next\/static\/[^"'\\\s)]+/g) ?? []);
}

function isKept(url) {
  const { origin, pathname } = new URL(url, location.origin);
  return (
    origin === location.origin &&
    ["/_next/static/", "/sounds/", "/content/"].some((start) => pathname.startsWith(start))
  );
}

function orError(response) {
  return response ?? Response.error();
}
