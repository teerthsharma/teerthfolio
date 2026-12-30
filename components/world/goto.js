// A click on a building sends the seal to its dock and opens it there.
import { dockPoint } from "../../lib/world/places";
import { live } from "../../lib/world/store";

export function goTo(place) {
  return (event) => {
    if (event.delta > 8) return; // that was a drag, not a click
    event.stopPropagation();
    const dock = dockPoint(place);
    live.target = { x: dock.x, z: dock.z };
    live.pendingOpen = place.id;
    live.travelTo = null;
  };
}
