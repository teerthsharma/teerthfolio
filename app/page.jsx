import SealGame from "../components/world/SealGame";
import { PERSON, WEBSITE, jsonLd } from "../lib/jsonld";
import { BELOW_PLACES } from "../lib/world/below";
import { LETTER, PLACES, PROFILE } from "../lib/world/places";

// Next resolves the root URL without its trailing slash, so canonical and og:url both point at the sitemap's home entry.
const OPEN_GRAPH = {
  title: "Teerth Sharma — Seal's Topology Land",
  description: "A seal, an island, and every project Teerth built, each one a place to slide up to.",
  type: "website",
  siteName: "Teerth Sharma",
};

export const metadata = { alternates: { canonical: "/" }, openGraph: { ...OPEN_GRAPH, url: "/" } };

export default function Home() {
  return (
    <main>
      <SealGame />
      <a className="privacy-link" href="/privacy" style={{ position: "fixed", left: 12, top: 72, zIndex: 5, font: "500 12px/1 var(--font-sans), sans-serif", color: "#5f5b53" }}>Privacy</a>
      <noscript>
        {/* No JS: hide the (inert) canvas shell and let the plain-text
            section below stand on its own, in the landing site's palette. */}
        <style>{`
          html, body {
            height: auto;
            overflow: visible;
            background: #fbfaf7;
          }
          .game { display: none; }
          .privacy-link { display: none; }
          section.sr-only {
            position: static;
            width: auto;
            height: auto;
            overflow: visible;
            clip-path: none;
            white-space: normal;
            max-width: 680px;
            margin: 0 auto;
            padding: 48px 16px;
            color: #1c1b19;
            font-family: var(--font-sans), sans-serif;
          }
          section.sr-only a { color: #163d9a; }
          section.sr-only h1, section.sr-only h2 { line-height: 1.15; letter-spacing: -0.02em; }
          section.sr-only article { border-bottom: 1px solid #e5e2da; padding: 24px 0; }
          section.sr-only article:last-of-type { border-bottom: 0; }
        `}</style>
        <div
          style={{
            background: "#fbfaf7",
            color: "#5f5b53",
            borderBottom: "1px solid #e5e2da",
            padding: "12px 16px",
            textAlign: "center",
            fontFamily: "var(--font-sans), sans-serif",
            fontSize: 14,
          }}
        >
          The island needs JavaScript. Here is the same work as plain text, or visit{" "}
          <a href={PROFILE.site} style={{ color: "#163d9a" }}>
            {PROFILE.site.replace(/^https?:\/\//, "").replace(/\/$/, "")}
          </a>
          .
        </div>
      </noscript>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd({ "@context": "https://schema.org", "@graph": [WEBSITE, PERSON] }) }}
      />
      {/* The same content as the island, as plain text for search engines and
          for visitors without JavaScript. SealGame marks it inert once the
          game runs, so its 30-odd links stop being invisible Tab stops. */}
      <section id="crawler-copy" className="sr-only" aria-label={`${PROFILE.name}'s projects`}>
        <h1>{PROFILE.name}: {PROFILE.title.replace("'", "’")}</h1>
        <p>{PROFILE.line}</p>
        <p><a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a></p>
        <p><a href="/privacy">Privacy</a></p>
        {[...PLACES, ...BELOW_PLACES, LETTER].map((place) => (
          <article key={place.id}>
            <h2>{place.id === "home" ? place.name : <a href={`/projects/${place.id}`}>{place.name}</a>}</h2>
            {place.section === "upstream" && <p>{place.verb} {place.repo} #{place.pr}: {place.title}</p>}
            <p>{place.hook}</p>
            <ul>
              {place.proof.map((p, i) => (
                <li key={i}>{p.value} {p.label}</li>
              ))}
            </ul>
            <p>{place.body}</p>
            {place.checks && (
              <>
                <h3>How it was checked</h3>
                <ul>{place.checks.map((c) => <li key={c}>{c}</li>)}</ul>
              </>
            )}
            <ul>
              {place.links.map((l) => (
                <li key={l.url}><a href={l.url}>{l.label}</a></li>
              ))}
            </ul>
          </article>
        ))}
      </section>
    </main>
  );
}
