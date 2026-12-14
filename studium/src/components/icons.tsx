import type { ReactNode } from "react";

const base = {
  width: 21, height: 21, viewBox: "0 0 24 24", fill: "none",
  stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

function wrap(children: ReactNode) {
  return function Icon() {
    return <svg {...base}>{children}</svg>;
  };
}

export const IconHome = wrap(<><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M9.5 21v-6h5v6" /></>);
export const IconChat = wrap(<><path d="M21 11.5a8.38 8.38 0 0 1-9.5 8.3L3 21l1.2-4.5A8.5 8.5 0 1 1 21 11.5z" /></>);
export const IconCards = wrap(<><rect x="3" y="6" width="13" height="15" rx="2" /><path d="M8 6V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" /><path d="M6.5 11h6M6.5 14.5h4" /></>);
export const IconQuiz = wrap(<><path d="M9 11l3 3 8-8" /><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11" /></>);
export const IconCalendar = wrap(<><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>);
export const IconTimer = wrap(<><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2.5M9 2h6" /></>);
export const IconChart = wrap(<><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>);
export const IconGear = wrap(<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09c0 .68.4 1.3 1 1.55.6.34 1.37.1 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.24.6.86 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.65 0-1.27.4-1.51 1z" /></>);
export const IconFlame = wrap(<><path d="M12 22c4.4 0 7-2.8 7-6.5 0-3-2-5.3-3.5-7C14 6.8 13 5 13 2c-3 2-4.5 4.6-4.6 7C7.4 8.3 6.6 7.3 6.2 5.6 5 7.4 5 9.4 5 15.5 5 19.2 7.6 22 12 22z" /></>);
export const IconSend = wrap(<><path d="M22 2 11 13" /><path d="M22 2 15 22l-4-9-9-4z" /></>);
export const IconArrow = wrap(<><path d="M5 12h14M13 6l6 6-6 6" /></>);
export const IconCheck = wrap(<><path d="M20 6 9 17l-5-5" /></>);
export const IconSpark = wrap(<><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="M19 15l.9 2.6L22.5 18.5l-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9z" /></>);
export const IconBook = wrap(<><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15z" /><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" /></>);
export const IconPath = wrap(<><path d="M4 20c5 0 5-3 8-3s6-1.2 6-3.6" strokeDasharray="1 3.2" /><circle cx="4.5" cy="19.5" r="1.8" /><path d="M17 11.5V4m0 0h4.5L19 6.8l2.5 2.3H17" /></>);
export const IconLock = wrap(<><rect x="4.5" y="10.5" width="15" height="10" rx="2" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" /><path d="M12 14.8v2.4" /></>);
export const IconTrophy = wrap(<><path d="M7 4h10v5a5 5 0 0 1-10 0V4z" /><path d="M7 5H4a3 3 0 0 0 3 3M17 5h3a3 3 0 0 1-3 3" /><path d="M12 14v3M8.5 21h7M12 17v-1.5" /></>);
export const IconPlay = wrap(<><path d="M7 4.5v15l13-7.5z" /></>);
export const IconSigma = wrap(<><path d="M18 4H6l6.5 8L6 20h12" /></>);
export const IconTarget = wrap(<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" /></>);
export const IconFlask = wrap(<><path d="M9 2.5h6" /><path d="M10.5 2.5v5.2L5.2 17.3A2.2 2.2 0 0 0 7.2 20.5h9.6a2.2 2.2 0 0 0 2-3.2l-5.3-9.6V2.5" /><path d="M7 14.5h10" /><circle cx="11" cy="17.4" r="0.7" fill="currentColor" stroke="none" /><circle cx="13.4" cy="18.7" r="0.7" fill="currentColor" stroke="none" /></>);
export const IconSearch = wrap(<><circle cx="11" cy="11" r="7" /><path d="m20.5 20.5-4.6-4.6" /></>);
export const IconStar = wrap(<><path d="m12 3.2 2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8L6.6 19.8l1-6L3.3 9.6l6-.9z" /></>);
export const IconChevronDown = wrap(<><path d="m5.5 9.5 6.5 6 6.5-6" /></>);
export const IconMenu = wrap(<><path d="M4 7h16M4 12h16M4 17h16" /></>);
export const IconClose = wrap(<><path d="M5.5 5.5l13 13M18.5 5.5l-13 13" /></>);
export const IconClock = wrap(<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>);
export const IconGlobe = wrap(<><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5S9.6 5.8 12 3.5z" /></>);
export const IconBookmark = wrap(<><path d="M6.5 3.5h11V21l-5.5-3.6L6.5 21z" /></>);
export const IconCap = wrap(<><path d="M12 4 2.8 8.2 12 12.4l9.2-4.2z" /><path d="M6.8 10.4v4.3c0 1.6 2.3 3 5.2 3s5.2-1.4 5.2-3v-4.3M21.2 8.2v5.3" /></>);
