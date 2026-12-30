// The cutscenes that play as baked film: public/film/<dock>.webm (AV1, 1080p) and .mp4 (HEVC, 720p), painted by film/ and encoded by
// scripts/film-encode.sh. One manifest per dock (lib/film/<dock>.js); a dock plays its film once it is listed here. Times are seconds of the film.
//   home     from here to the end the film dissolves into the live island, whose picture its last shot matches
//   still    the frame shown, unmoving, to a visitor who asked for reduced motion
//   world    a crossing film only: the second from which nothing of either world is in the picture
//   bubbles, credit    lib/anime/cutscenes/framework/overlay.js; the credit runs on over the island once the film is gone
//   cues     lib/world/cutscene/cues.js
import crossing from "./crossing.js";
import crossingUp from "./crossing-up.js";
import efLetter from "./ef-letter.js";
import home from "./home.js";
import loopAwakening from "./loop-awakening.js";
import pAetherLang from "./p-aether-lang.js";
import pAsmodeus from "./p-asmodeus.js";
import pCaustic from "./p-caustic.js";
import pEpsilonHollow from "./p-epsilon-hollow.js";
import pFaraday from "./p-faraday.js";
import pMonodromy from "./p-monodromy.js";
import pNerve from "./p-nerve.js";
import pPlanimeter from "./p-planimeter.js";
import pResolvent from "./p-resolvent.js";
import pSeparatrix from "./p-separatrix.js";
import pSigmoid from "./p-sigmoid.js";
import pTangle from "./p-tangle.js";
import pTopologicalMlToolkit from "./p-topological-ml-toolkit.js";
import pUriel from "./p-uriel.js";
import prAnyps512609 from "./pr-anyps5-12609.js";
import prHighway3244 from "./pr-highway-3244.js";
import prMujoco3396 from "./pr-mujoco-3396.js";
import prNemoRelay481 from "./pr-nemo-relay-481.js";
import prOpenxla46539 from "./pr-openxla-46539.js";
import prPolychrom79 from "./pr-polychrom-79.js";
import prPyrefly4180 from "./pr-pyrefly-4180.js";
import prTensorflow124410 from "./pr-tensorflow-124410.js";
import prTensorflow128930 from "./pr-tensorflow-128930.js";
import prTopograph432 from "./pr-topograph-432.js";
import prTritonKernels22 from "./pr-triton-kernels-22.js";
import prWarp2421 from "./pr-warp-2421.js";
import prXnnpack10801 from "./pr-xnnpack-10801.js";
import prZstd4724 from "./pr-zstd-4724.js";
import spawnSeal from "./spawn-seal.js";
import uAlcyone from "./u-alcyone.js";
import uCollapse from "./u-collapse.js";
import uLatent from "./u-latent.js";
import uLeopard from "./u-leopard.js";
import uSameworld from "./u-sameworld.js";

export const FILMS = {
  crossing: crossing,
  "crossing-up": crossingUp,
  "ef-letter": efLetter,
  home,
  "loop-awakening": loopAwakening,
  "p-aether-lang": pAetherLang,
  "p-asmodeus": pAsmodeus,
  "p-caustic": pCaustic,
  "p-epsilon-hollow": pEpsilonHollow,
  "p-faraday": pFaraday,
  "p-monodromy": pMonodromy,
  "p-nerve": pNerve,
  "p-planimeter": pPlanimeter,
  "p-resolvent": pResolvent,
  "p-separatrix": pSeparatrix,
  "p-sigmoid": pSigmoid,
  "p-tangle": pTangle,
  "p-topological-ml-toolkit": pTopologicalMlToolkit,
  "p-uriel": pUriel,
  "pr-anyps5-12609": prAnyps512609,
  "pr-highway-3244": prHighway3244,
  "pr-mujoco-3396": prMujoco3396,
  "pr-nemo-relay-481": prNemoRelay481,
  "pr-openxla-46539": prOpenxla46539,
  "pr-polychrom-79": prPolychrom79,
  "pr-pyrefly-4180": prPyrefly4180,
  "pr-tensorflow-124410": prTensorflow124410,
  "pr-tensorflow-128930": prTensorflow128930,
  "pr-topograph-432": prTopograph432,
  "pr-triton-kernels-22": prTritonKernels22,
  "pr-warp-2421": prWarp2421,
  "pr-xnnpack-10801": prXnnpack10801,
  "pr-zstd-4724": prZstd4724,
  "spawn-seal": spawnSeal,
  "u-alcyone": uAlcyone,
  "u-collapse": uCollapse,
  "u-latent": uLatent,
  "u-leopard": uLeopard,
  "u-sameworld": uSameworld,
};

// one card look for every credit, above the pup and clear of the HUD's prompt; a film whose pup stands higher sets its own `style.y`
export const CREDIT_STYLE = { size: 0.026, subSize: 0.019, y: 0.55, card: { bg: "rgba(255,253,244,.96)", border: "#17141f", w: 2, radius: 12, pad: "12px 26px" } };
