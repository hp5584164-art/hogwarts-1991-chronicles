import React, { useState } from "react";
import { HOUSES, LOCATIONS, SCENE_IMAGES } from "../data/hogwartsData";
import { HouseId, LocationId, NPCId } from "../types/game";

export const HouseCrestSvg: React.FC<{
  house: HouseId | null;
  className?: string;
}> = ({ house, className = "w-10 h-10" }) => {
  const accent = house ? HOUSES[house].accentHex : "#c9a255";
  const bgFill = house ? HOUSES[house].badgeBg : "rgba(201, 162, 85, 0.14)";

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M32 4L54 12V31C54 44.5 44.2 55.3 32 60C19.8 55.3 10 44.5 10 31V12L32 4Z"
        fill={bgFill}
        stroke={accent}
        strokeWidth="2.2"
      />
      <path
        d="M32 9L49 15.4V31C49 41.8 41.4 50.4 32 54.4C22.6 50.4 15 41.8 15 31V15.4L32 9Z"
        stroke={accent}
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      {house === "gryffindor" && (
        <path
          d="M32 18C27 18 23 21.5 23 26.5C23 30 25 32.5 27 34L24 44H40L37 34C39 32.5 41 30 41 26.5C41 21.5 37 18 32 18ZM29 25.5C29 24.7 29.7 24 30.5 24C31.3 24 32 24.7 32 25.5M34 25.5C34 24.7 34.7 24 35.5 24"
          stroke={accent}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {house === "slytherin" && (
        <path
          d="M38 20C33 18 26 20 26 25C26 29.5 38 30 38 35C38 40 31 43 24 40M28 22L25 19"
          stroke={accent}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      )}
      {house === "ravenclaw" && (
        <path
          d="M19 31C23 25 28 23 32 20C36 23 41 25 45 31M25 35L32 27L39 35M32 27V44"
          stroke={accent}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {house === "hufflepuff" && (
        <path
          d="M23 37C23 28 27 22 32 22C37 22 41 28 41 37M26 30H38M28 36H36"
          stroke={accent}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}
      {!house && (
        <text
          x="32"
          y="38"
          textAnchor="middle"
          fill={accent}
          fontSize="18"
          fontFamily="Cormorant Garamond, serif"
          fontWeight="700"
        >
          H
        </text>
      )}
    </svg>
  );
};

export const SceneBackdrop: React.FC<{
  locationId: LocationId;
  playerHouse: HouseId | null;
  isSortingHatMoment?: boolean;
}> = ({ locationId, playerHouse, isSortingHatMoment }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const loc = LOCATIONS[locationId];
  const imgSrc = isSortingHatMoment ? SCENE_IMAGES.greatHall : loc.imageUrl;

  const houseTint =
    locationId === "common_room" && playerHouse ? HOUSES[playerHouse].accentHex : "#c9a255";

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-gradient-to-br ${loc.fallbackGradient}`}
    >
      {/* Decorative Gothic architectural SVG fallback always rendered underneath */}
      <svg
        viewBox="0 0 800 450"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full opacity-30 pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="castleGlow" cx="50%" cy="35%" r="55%">
            <stop offset="0%" stopColor={houseTint} stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0b0d12" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="450" fill="url(#castleGlow)" />
        <path
          d="M180 450V220C180 120 260 60 400 60C540 60 620 120 620 220V450"
          stroke={houseTint}
          strokeOpacity="0.35"
          strokeWidth="2"
          fill="none"
        />
        <path
          d="M250 450V240C250 165 310 115 400 115C490 115 550 165 550 240V450"
          stroke={houseTint}
          strokeOpacity="0.22"
          strokeWidth="1.5"
          fill="none"
        />
        <circle cx="400" cy="145" r="24" stroke={houseTint} strokeOpacity="0.3" fill="none" />
      </svg>

      {!imgFailed && (
        <img
          src={imgSrc}
          alt={loc.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="relative z-10 w-full h-full object-cover object-center transition-opacity duration-300"
        />
      )}

      {/* Contrast scrim for text legibility */}
      <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#0b0d12] via-[#0b0d12]/35 to-[#0b0d12]/50 pointer-events-none" />
    </div>
  );
};

interface NpcVisualSpec {
  initials: string;
  hair: string;
  skin: string;
  robe: string;
  accent: string;
  glasses?: boolean;
  scar?: boolean;
  beard?: boolean;
  hat?: boolean;
}

const NPC_SPECS: Record<NPCId, NpcVisualSpec> = {
  harry: {
    initials: "HP",
    hair: "#1b1a1f",
    skin: "#e9cbb3",
    robe: "#1b1d26",
    accent: "#c94a38",
    glasses: true,
    scar: true,
  },
  hermione: {
    initials: "HG",
    hair: "#6a452d",
    skin: "#edd1ba",
    robe: "#1b1d26",
    accent: "#c94a38",
  },
  ron: {
    initials: "RW",
    hair: "#b84925",
    skin: "#f0d3bc",
    robe: "#1b1d26",
    accent: "#c94a38",
  },
  draco: {
    initials: "DM",
    hair: "#e2d8b4",
    skin: "#f2dfd1",
    robe: "#151a18",
    accent: "#3b8c66",
  },
  neville: {
    initials: "NL",
    hair: "#594333",
    skin: "#eed0b9",
    robe: "#1b1d26",
    accent: "#c94a38",
  },
  mcgonagall: {
    initials: "MM",
    hair: "#36343a",
    skin: "#e6cab6",
    robe: "#184232",
    accent: "#c9a255",
    glasses: true,
    hat: true,
  },
  snape: {
    initials: "SS",
    hair: "#121318",
    skin: "#dfd1c5",
    robe: "#101116",
    accent: "#3b8c66",
  },
  dumbledore: {
    initials: "AD",
    hair: "#d9dde6",
    skin: "#e8ccb7",
    robe: "#2e2447",
    accent: "#c9a255",
    glasses: true,
    beard: true,
  },
  hagrid: {
    initials: "RH",
    hair: "#3d291d",
    skin: "#dfb99c",
    robe: "#4a3324",
    accent: "#cfa23d",
    beard: true,
  },
  sorting_hat: {
    initials: "MP",
    hair: "#4d3626",
    skin: "#4d3626",
    robe: "#3a281c",
    accent: "#c9a255",
    hat: true,
  },
};

export const CharacterPortrait: React.FC<{
  speakerId: NPCId | "narrator";
  playerHouse: HouseId | null;
  size?: "sm" | "md" | "lg";
}> = ({ speakerId, playerHouse, size = "md" }) => {
  const [hatImgFailed, setHatImgFailed] = useState(false);

  const dims =
    size === "sm" ? "w-11 h-11" : size === "lg" ? "w-20 h-24 md:w-24 md:h-28" : "w-16 h-16";

  if (speakerId === "narrator") {
    return (
      <div
        className={`${dims} rounded-xl border border-[#c9a255]/35 bg-[#141720]/90 flex items-center justify-center shrink-0 shadow-lg`}
      >
        <HouseCrestSvg house={playerHouse} className="w-9 h-9" />
      </div>
    );
  }

  if (speakerId === "sorting_hat" && !hatImgFailed) {
    return (
      <div
        className={`${dims} rounded-xl overflow-hidden border border-[#c9a255]/50 bg-[#1a1511] shrink-0 shadow-lg`}
      >
        <img
          src={SCENE_IMAGES.sortingHat}
          alt="Chiếc Mũ Phân Loại"
          referrerPolicy="no-referrer"
          onError={() => setHatImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const spec = NPC_SPECS[speakerId];

  return (
    <div
      className={`${dims} rounded-xl overflow-hidden border bg-[#141720] shrink-0 shadow-lg relative`}
      style={{ borderColor: `${spec.accent}66` }}
    >
      <svg viewBox="0 0 80 96" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id={`bg_${speakerId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e2230" />
            <stop offset="100%" stopColor="#0f1118" />
          </linearGradient>
        </defs>
        <rect width="80" height="96" fill={`url(#bg_${speakerId})`} />
        <circle cx="40" cy="36" r="24" fill={spec.accent} fillOpacity="0.14" />

        {/* Robes */}
        <path d="M12 96C14 72 25 64 40 64C55 64 66 72 68 96H12Z" fill={spec.robe} />
        <path d="M32 64L40 78L48 64" stroke={spec.accent} strokeWidth="2.2" fill="none" />

        {/* Head & Hair */}
        <ellipse cx="40" cy="39" rx="14" ry="16" fill={spec.skin} />
        <path
          d="M25 36C25 22 33 16 40 16C48 16 55 22 55 36C52 28 46 25 40 25C34 25 28 28 25 36Z"
          fill={spec.hair}
        />

        {spec.hat && (
          <path d="M20 27H60L46 8L34 10L20 27Z" fill={spec.robe} stroke={spec.accent} strokeWidth="1" />
        )}

        {/* Eyes */}
        <circle cx="34.5" cy="39" r="1.7" fill="#18181f" />
        <circle cx="45.5" cy="39" r="1.7" fill="#18181f" />

        {spec.glasses && (
          <g stroke="#d5bc7e" strokeWidth="1.2" fill="none">
            <circle cx="34.5" cy="39" r="4.2" />
            <circle cx="45.5" cy="39" r="4.2" />
            <line x1="38.7" y1="39" x2="41.3" y2="39" />
          </g>
        )}

        {spec.scar && (
          <path d="M44 28L46 31L44 33" stroke="#b93c32" strokeWidth="1.2" fill="none" />
        )}

        {spec.beard && (
          <path d="M27 44C28 58 34 66 40 66C46 66 52 58 53 44" fill={spec.hair} opacity="0.95" />
        )}
      </svg>
    </div>
  );
};
