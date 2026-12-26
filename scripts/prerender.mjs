import { readFile, writeFile, mkdtemp, rm } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { build } from "vite";
import { photos, posters } from "../media.js";
import { links, repository, skills } from "../profile.js";

// Keep the server bundle outside dist so only rendered HTML gets deployed.
const temp = await mkdtemp(resolve("node_modules", ".portfolio-"));
let markup;
try {
  await build({
    configFile: false,
    publicDir: false,
    logLevel: "error",
    build: {
      ssr: "App.jsx",
      outDir: temp,
      rollupOptions: { output: { entryFileNames: "render.mjs" } },
    },
  });
  const { default: App } = await import(
    pathToFileURL(resolve(temp, "render.mjs"))
  );
  markup = renderToString(createElement(App));
} finally {
  await rm(temp, { recursive: true, force: true });
}

const { SITE_URL, VERCEL_PROJECT_PRODUCTION_URL, VERCEL_ENV } = process.env;
const configured =
  SITE_URL ||
  (VERCEL_PROJECT_PRODUCTION_URL && "https://" + VERCEL_PROJECT_PRODUCTION_URL);
const site = configured ? new URL(configured) : null;
if (
  site &&
  (site.protocol !== "https:" ||
    site.search ||
    site.hash ||
    site.username ||
    site.password)
)
  throw new Error(
    "SITE_URL must be a public HTTPS URL without credentials, query or fragment",
  );
if (site && !site.pathname.endsWith("/")) site.pathname += "/";
const url = (path) => (site ? new URL(path, site).href : path || "./");
const name = "Sandeep Karmata";
const person = { "@id": url("#person") };
const description =
  "Sandeep Karmata’s portfolio covering cybersecurity, cloud security, DevOps, DevSecOps, community leadership, graphic design, music and photography in Gujarat, India.";
const imageNodes = [
  ...Object.entries(photos).map(([id, item]) => ({
    id,
    title: item.title,
    caption: item.alt,
  })),
  ...Object.entries(posters).map(([id, [title, width, height, caption]]) => ({
    id,
    title: title + " by " + name,
    caption,
    width,
    height,
    creator: person,
  })),
].map(({ id, title, ...properties }) => ({
  "@type": "ImageObject",
  "@id": url("#image-" + id),
  name: title,
  contentUrl: url("gallery/" + id + ".webp"),
  ...properties,
}));
const portrait = imageNodes[0];
const graph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage",
      "@id": url("#profile"),
      url: url(""),
      name: name + " — Portfolio",
      inLanguage: "en",
      description,
      mainEntity: person,
      primaryImageOfPage: { "@id": portrait["@id"] },
      image: imageNodes.map((image) => ({ "@id": image["@id"] })),
      hasPart: { "@id": url("#projects") },
    },
    {
      "@type": "Person",
      ...person,
      name,
      url: url(""),
      image: portrait.contentUrl,
      sameAs: Object.values(links).filter(Boolean),
      homeLocation: { "@type": "State", name: "Gujarat, India" },
      affiliation: { "@type": "CollegeOrUniversity", name: "Parul University" },
      knowsAbout: [
        ...skills.map(([title]) => title),
        "Graphic design",
        "Music composition",
        "Photography",
        "Video editing",
        "Community building",
      ],
    },
    {
      "@type": "SoftwareSourceCode",
      "@id": url("#projects"),
      name: "CodeFortress CI",
      author: person,
      codeRepository: repository,
      description:
        "A DevSecOps pipeline for automated security checks and centralised reporting.",
    },
    ...imageNodes,
  ],
};
const escape = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const tags = [
  '<meta name="author" content="Sandeep Karmata">',
  '<meta name="robots" content="' +
    (VERCEL_ENV === "preview"
      ? "noindex"
      : "index,follow,max-image-preview:large") +
    '">',
  '<meta property="og:type" content="profile">',
  '<meta property="og:title" content="Sandeep Karmata — Portfolio">',
  '<meta property="og:description" content="' + escape(description) + '">',
  '<meta property="og:image:alt" content="' + escape(portrait.caption) + '">',
  '<meta name="twitter:card" content="summary">',
  '<script type="application/ld+json">' +
    JSON.stringify(graph).replaceAll("<", "\\u003c") +
    "</script>",
];
let robots =
  "User-agent: *\nDisallow: " + (site?.pathname || "/") + "gallery/ncc.webp\n";
if (site) {
  tags.push(
    '<link rel="canonical" href="' + escape(site.href) + '">',
    '<meta property="og:url" content="' + escape(site.href) + '">',
    '<meta property="og:image" content="' + escape(portrait.contentUrl) + '">',
  );
  const entries = imageNodes
    .map(
      ({ contentUrl }) =>
        "<image:image><image:loc>" +
        escape(contentUrl) +
        "</image:loc></image:image>",
    )
    .join("\n");
  await writeFile(
    "dist/sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
<url><loc>${escape(site.href)}</loc>
${entries}
</url></urlset>`,
  );
  robots += "Sitemap: " + url("sitemap.xml") + "\n";
} else
  console.warn(
    "No production domain supplied. Skipping the canonical URL and absolute sitemap.",
  );
const html = await readFile("dist/index.html", "utf8");
await writeFile("dist/robots.txt", robots);
await writeFile(
  "dist/index.html",
  html
    .replace("</head>", () => tags.join("\n") + "</head>")
    .replace(
      '<div id="root"></div>',
      () => '<div id="root">' + markup + "</div>",
    ),
);
