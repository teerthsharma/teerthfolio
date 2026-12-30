import { SITE_URL } from "../lib/site";
import { BELOW_PLACES } from "../lib/world/below";
import { LETTER, PLACES } from "../lib/world/places";

export default function sitemap() {
  return [
    { url: SITE_URL },
    ...[...PLACES, ...BELOW_PLACES, LETTER].filter((p) => p.id !== "home").map((p) => ({ url: `${SITE_URL}/projects/${p.id}` })),
  ];
}
