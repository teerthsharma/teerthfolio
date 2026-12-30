import { SITE_URL } from "../lib/site";
import { BELOW_PLACES } from "../lib/world/below";
import { PLACES } from "../lib/world/places";

export default function sitemap() {
  return [
    { url: SITE_URL },
    ...[...PLACES, ...BELOW_PLACES].filter((p) => p.id !== "home").map((p) => ({ url: `${SITE_URL}/projects/${p.id}` })),
  ];
}
