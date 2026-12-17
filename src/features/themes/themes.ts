export const THEMES = {
  default: "",

  ultraViolet:
    "bg-gradient-to-br from-violet-600 via-purple-500 to-fuchsia-500 text-white font-semibold leading-relaxed drop-shadow-md border-violet-400 shadow-lg",

  cosmicBlue:
    "bg-gradient-to-br from-blue-600 via-indigo-500 to-violet-500 text-white font-semibold leading-relaxed drop-shadow-md border-blue-400 shadow-lg border-2",

  electricLime:
    "bg-gradient-to-br from-lime-500 via-green-500 to-emerald-600 text-gray-900 font-bold leading-relaxed drop-shadow-sm border-lime-300 shadow-lg",

  sunriseFire:
    "bg-gradient-to-br from-yellow-400 via-orange-500 to-red-600 text-gray-900 font-bold leading-relaxed drop-shadow-sm border-yellow-300 shadow-lg",

  tropicalPunch:
    "bg-gradient-to-br from-pink-500 via-rose-500 to-orange-500 text-white font-semibold leading-relaxed drop-shadow-md border-pink-400 shadow-lg",

  vaporwave:
    "bg-gradient-to-br from-fuchsia-500 via-sky-400 to-cyan-300 text-gray-900 font-bold leading-relaxed drop-shadow-sm border-fuchsia-300 shadow-lg",

  oceanBreeze:
    "bg-gradient-to-br from-cyan-500 via-blue-500 to-indigo-600 text-white font-semibold leading-relaxed drop-shadow-md border-cyan-300 shadow-lg border-2",

  hotPink:
    "bg-gradient-to-br from-pink-600 via-pink-500 to-rose-500 text-white font-semibold leading-relaxed drop-shadow-md border-pink-300 shadow-xl shadow-pink-200",

  auroraGlow:
    "bg-gradient-to-br from-teal-400 via-emerald-500 to-green-500 text-gray-900 font-bold leading-relaxed drop-shadow-sm border-teal-300 shadow-xl shadow-green-200/50",

  magmaFlow:
    "bg-gradient-to-br from-red-600 via-orange-500 to-amber-500 text-white font-semibold leading-relaxed drop-shadow-md border-red-400 shadow-xl shadow-red-200/50",

  glacierMint:
    "bg-gradient-to-br from-blue-400 via-cyan-300 to-emerald-400 text-gray-900 font-bold leading-relaxed drop-shadow-sm border-cyan-300 shadow-lg shadow-cyan-200/50 border-2",
};

export type CardTheme = keyof typeof THEMES;
