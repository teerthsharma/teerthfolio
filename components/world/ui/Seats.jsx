"use client";

// What the hunt shows: the iris between the two worlds, the last thing an echo said, and the ring of seats once one is taken.

import { useEffect, useState } from "react";
import { SEATS, lit } from "../../../lib/world/story";
import { useUi } from "../../../lib/world/store";

const SAID_MS = 3600;

export default function Seats() {
  const crossing = useUi((s) => s.crossing);
  const caught = useUi((s) => s.caught);
  const say = useUi((s) => s.say);
  const busy = useUi((s) => Boolean(s.cutscene || s.open || s.list));
  const [quiet, setQuiet] = useState(null);
  const [way, setWay] = useState(null); // kept while the iris opens again, or the white one turns red as it goes
  if (crossing && crossing !== way) setWay(crossing);
  useEffect(() => {
    if (!say) return undefined;
    const id = setTimeout(() => setQuiet(say), SAID_MS);
    return () => clearTimeout(id);
  }, [say]);
  return (
    <>
      <div className="seats" data-on={caught > 0 && !busy} role="img" aria-label={`${caught} of ${SEATS} echoes caught`}>
        {Array.from({ length: SEATS }, (_, i) => (
          <i key={i} data-lit={caught > 0 && lit(i)} style={{ "--a": `${(360 / (SEATS + 1)) * (i + 1)}deg` }} />
        ))}
        <b data-lit={caught === SEATS} />
      </div>
      <p className="echo-say" data-on={Boolean(say) && say !== quiet && !busy} aria-live="polite">{say?.text}</p>
      <div className="crossing" data-on={Boolean(crossing)} data-way={way ?? undefined} aria-hidden="true" />
    </>
  );
}
