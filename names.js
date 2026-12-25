/*
  ALL THE NAMES ON THE SITE ARE HERE.

  To correct a name: change the text between the quotes.
  To confirm an Arabic name: change  confirmed: false  to  confirmed: true
  and the "to check" label disappears from its card.
*/
const NAMES = {
  sun:       { french: "Le soleil",            arabic: "الشمس",         confirmed: true },
  flag:      { french: "Le drapeau tunisien",  arabic: "علم تونس",      confirmed: true },
  borj:      { french: "Borj el Kebir",        arabic: "البرج الكبير",  confirmed: true },
  port:      { french: "Le port de Mahdia",    arabic: "البرط",  confirmed: true },
  barque:    { french: "La barque de pêche",   arabic: "فلوكة",         confirmed: true },
  chalutier: { french: "Le chalutier",         arabic: "فلوكة",        confirmed: true },
  nets:      { french: "Les filets de pêche",  arabic: "شبك",          confirmed: true },
  cat:       { french: "Le chat errant",       arabic: "قطوس",          confirmed: true },

  // The dive, from shallow to deep
  daurade:    { french: "La daurade royale",  arabic: "وراطة",         confirmed: false },
  mulet:      { french: "Le mulet",           arabic: "بوري",          confirmed: false },
  sardine:    { french: "La sardine",         arabic: "سردينة",        confirmed: false },
  loup:       { french: "Le loup de mer",     arabic: "قاروص",         confirmed: false },
  rouget:     { french: "Le rouget",          arabic: "تريلية",        confirmed: false },
  hippocampe: { french: "L'hippocampe",       arabic: "حصان البحر",    confirmed: false },
  merou:      { french: "Le mérou",           arabic: "مناني",         confirmed: false },
  poulpe:     { french: "Le poulpe",          arabic: "قرنيط",         confirmed: false },

  // The sea floor
  algue:      { french: "L'algue",            arabic: "حشيش البحر",    confirmed: false },
  rocher:     { french: "Le rocher",          arabic: "صخرة",          confirmed: false },
  etoile:     { french: "L'étoile de mer",    arabic: "نجمة البحر",    confirmed: false },
};
