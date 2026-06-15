// Navigation table driving the sidebar and the AppShell page switch.
// Foundation owns this file.
import type { ComponentType, SVGProps } from "react";
import type { Route } from "../shared/types";
import {
  PlayIcon,
  TunerIcon,
  MetronomeIcon,
  ChordsIcon,
  RoadmapIcon,
  TutorIcon,
} from "./icons";

export interface NavItem {
  key: string;
  route: Route;
  /** i18n key under the `nav` namespace. */
  labelKey: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

export const NAV: NavItem[] = [
  { key: "player", route: "player", labelKey: "nav.player", icon: PlayIcon },
  { key: "tuner", route: "tuner", labelKey: "nav.tuner", icon: TunerIcon },
  {
    key: "metronome",
    route: "metronome",
    labelKey: "nav.metronome",
    icon: MetronomeIcon,
  },
  { key: "chords", route: "chords", labelKey: "nav.chords", icon: ChordsIcon },
  {
    key: "roadmap",
    route: "roadmap",
    labelKey: "nav.roadmap",
    icon: RoadmapIcon,
  },
  { key: "tutor", route: "tutor", labelKey: "nav.tutor", icon: TutorIcon },
];
