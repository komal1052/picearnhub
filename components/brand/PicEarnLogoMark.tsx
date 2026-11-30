"use client";

export default function PicEarnLogoMark({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="peh-purple" x1="20" y1="20" x2="100" y2="106" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6339DF" />
          <stop offset="100%" stopColor="#4213B8" />
        </linearGradient>
      </defs>

      {/* Shutter button */}
      <rect x="27" y="16" width="11" height="4.5" rx="2" fill="#17152F" />

      {/* Camera body outline (open at bottom for podium) */}
      <path
        d="M42 74H25C19.477 74 15 69.523 15 64V33C15 27.477 19.477 23 25 23H37L43.5 14.5C45 12.6 47.2 11.5 49.6 11.5H70.4C72.8 11.5 75 12.6 76.5 14.5L83 23H95C100.523 23 105 27.477 105 33V64C105 69.523 100.523 74 95 74H78"
        stroke="#17152F"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Outer lens ring */}
      <circle cx="60" cy="48.5" r="24" stroke="#17152F" strokeWidth="5.5" fill="#FFFFFF" />

      {/* Purple aperture iris */}
      <g fill="url(#peh-purple)">
        <path d="M60 29.5A19 19 0 0 1 73.8 35.4L63.8 41.2L56.2 29.9A19 19 0 0 1 60 29.5Z" />
        <path d="M76.5 38.9A19 19 0 0 1 78.2 54L68.2 48.2L73.6 36.2A19 19 0 0 1 76.5 38.9Z" />
        <path d="M76.1 58A19 19 0 0 1 62.6 67.3L62.6 55.8L77.5 55.8A19 19 0 0 1 76.1 58Z" />
        <path d="M58.4 67.4A19 19 0 0 1 44.6 61.1L54.6 55.3L60.8 67.1A19 19 0 0 1 58.4 67.4Z" />
        <path d="M42.8 57.5A19 19 0 0 1 41.9 42.5L51.9 48.3L45.2 60A19 19 0 0 1 42.8 57.5Z" />
        <path d="M44 38.8A19 19 0 0 1 53.5 30.6L53.5 42.2L42.5 41.1A19 19 0 0 1 44 38.8Z" />
      </g>

      {/* Lens specular glint */}
      <path
        d="M46.5 42.5C47.5 39.2 50 36.8 53 35.8"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* 3-step winner podium */}
      <rect x="27" y="84" width="17" height="12" rx="2.5" fill="url(#peh-purple)" />
      <rect x="76" y="84" width="17" height="12" rx="2.5" fill="url(#peh-purple)" />
      <rect x="46" y="74" width="28" height="23" rx="3" fill="url(#peh-purple)" />

      {/* Center podium star */}
      <path
        d="M60 79.5L62.1 83.8L66.8 84.5L63.4 87.8L64.2 92.5L60 90.3L55.8 92.5L56.6 87.8L53.2 84.5L57.9 83.8L60 79.5Z"
        fill="#FFFFFF"
      />

      {/* Curved base arc */}
      <path
        d="M12 103C38 94.5 82 94.5 108 103C82 99.5 38 99.5 12 103Z"
        fill="url(#peh-purple)"
      />
    </svg>
  );
}
