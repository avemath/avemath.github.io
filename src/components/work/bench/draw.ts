// Each project's drawing on the /work/ workbench, by slug. The bench draws them in place; the course
// cards under the thread map (BenchThumb.astro) reuse them as thumbnails.
import Rampage from "./Rampage.astro";
import LedSpectrum from "./LedSpectrum.astro";
import SignalsScope from "./SignalsScope.astro";
import V2v from "./V2v.astro";
import BellhopPrint from "./BellhopPrint.astro";
import IntegerTank from "./IntegerTank.astro";
import OnrFolder from "./OnrFolder.astro";
import LandspaceMap from "./LandspaceMap.astro";
import AbstractStack from "./AbstractStack.astro";
import SwimClipboard from "./SwimClipboard.astro";
import PoolSketch from "./PoolSketch.astro";
import Planner from "./Planner.astro";
import JanusSim from "./JanusSim.astro";
import SmallWorld from "./SmallWorld.astro";
import StoryModel from "./StoryModel.astro";

export const DRAW: Record<string, any> = {
  rampage: Rampage,
  "led-audio-spectrum": LedSpectrum,
  "signals-playground": SignalsScope,
  "v2v-bsm-ofdm": V2v,
  "bellhop-sim": BellhopPrint,
  "integer-internship": IntegerTank,
  "onr-intelligent-data-management": OnrFolder,
  landspace: LandspaceMap,
  "plv-abstract-builder": AbstractStack,
  "little-explorer-swim": SwimClipboard,
  "acoustic-pool-alarm": PoolSketch,
  "aves-planner": Planner,
  "ee7615-janus-channel-access": JanusSim,
  "ee7798-small-world-acoustic": SmallWorld,
  "ee4745-small-language-model": StoryModel,
};
