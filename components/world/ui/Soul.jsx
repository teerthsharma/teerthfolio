"use client";

// The head statue's question (lib/world/crossing.js holds the rules): a speech box low on the screen, not modal, so a driving
// pup keeps driving. Y, E or Enter say yes and N or Escape no, and while it is up those keys do nothing else.

import { useEffect, useRef, useState } from "react";
import { answerSoul, spell } from "../../../lib/world/crossing";
import { setUi, useUi } from "../../../lib/world/store";
import { arrivalClock } from "../replay";

const QUESTION = "Will you sell your soul?";
const REPLY = "I'm stone. I can wait.";
const KEYS = { y: true, e: true, enter: true, n: false, escape: false };

function onKey(e) {
  const key = e.key.toLowerCase();
  if (!(key in KEYS) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (key === "enter" && e.target.closest?.("a, button")) return; // a focused button does its own thing
  e.preventDefault();
  e.stopImmediatePropagation();
  if (!e.repeat) answerSoul(KEYS[key], arrivalClock.t);
}

// SEAL, typed anywhere at the hideout: its S and A still drive, and its E may open the hideout's panel, which the crossing closes
function onLetter(e) {
  if (e.key.length !== 1 || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input, textarea, [contenteditable]")) return;
  spell(e.key, arrivalClock.t);
}

// The same word for a screen without keys: a tap on the head statue (buildings/Hideout.jsx) focuses this field, and the
// tablet's keyboard comes up. It lies under the top bar, clear of that keyboard, and is never hidden, only clear: a hidden
// field takes no focus.
function Password() {
  const word = useUi((s) => s.word);
  const field = useRef(null);
  const [text, setText] = useState("");
  if (!word && text) setText("");
  useEffect(() => { if (!word) field.current.blur(); }, [word]);
  const onChange = (e) => {
    const all = e.target.value.replace(/[^a-z]/gi, "").toLowerCase();
    const next = all.slice(4 * Math.floor(Math.max(0, all.length - 1) / 4)); // a wrong word makes way for the next letter
    setText(next);
    if (next) spell(next, arrivalClock.t);
  };
  return (
    <label className="soul spell" aria-hidden={!word} data-on={word} data-wrong={text.length === 4}>
      <span className="soul-line">Password?</span>
      <span className="spell-word" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => <b key={i} data-on={Boolean(text[i])}>{text[i]}</b>)}
      </span>
      <input
        ref={field}
        id="password"
        type="text"
        name="hideout-word"
        value={text}
        onChange={onChange}
        onFocus={() => setUi({ word: true, ask: null })}
        onBlur={() => setUi({ word: false })}
        onKeyDown={(e) => /^(Escape|Arrow)/.test(e.key) && e.currentTarget.blur()}
        tabIndex={word ? 0 : -1}
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
      />
    </label>
  );
}

export default function Soul() {
  const ask = useUi((s) => s.ask);
  const [shown, setShown] = useState(ask); // the words stay while the box fades out
  if (ask && ask !== shown) setShown(ask);
  useEffect(() => {
    if (!ask) return undefined;
    window.addEventListener("keydown", onKey, true); // capture: ahead of the game's and the HUD's own keys
    return () => window.removeEventListener("keydown", onKey, true);
  }, [ask]);
  useEffect(() => {
    window.addEventListener("keydown", onLetter, true);
    return () => window.removeEventListener("keydown", onLetter, true);
  }, []);
  return (
    <>
      <div className="soul" role="dialog" aria-labelledby="soul-line" data-state={ask ? "open" : "closed"} inert={!ask}>
        <p id="soul-line" className="soul-line">{shown === "no" ? REPLY : QUESTION}</p>
        {shown !== "no" && (
          <div className="soul-answers">
            <button type="button" className="btn soul-yes" aria-keyshortcuts="Y E Enter" onClick={() => answerSoul(true, arrivalClock.t)}>
              Yes <kbd className="only-fine" aria-hidden="true">Y</kbd>
            </button>
            <button type="button" className="btn soul-no" aria-keyshortcuts="N Escape" onClick={() => answerSoul(false, arrivalClock.t)}>
              No <kbd className="only-fine" aria-hidden="true">N</kbd>
            </button>
          </div>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {ask === "no" ? REPLY : ask ? QUESTION : ""}
      </p>
      <Password />
    </>
  );
}
