/*
  ALL THE NAMES ON THE SITE ARE HERE.

  To correct a name: change the text between the quotes.
  To confirm an Arabic name: change  confirmed: false  to  confirmed: true
  and the "à vérifier" label disappears from its card.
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

  // The fish, from shallow to deep.
  // "fish: true" means that it counts in the discovery counter.
  sardine:         { french: "Sardine",                 arabic: "سردينة",        confirmed: true, fish: true },
  maquereau:       { french: "Maquereau",               arabic: "بوڨة",          confirmed: true, fish: true },
  chinchard:       { french: "Chinchard",               arabic: "شورو",          confirmed: true, fish: true },
  serre:           { french: "Serre",                   arabic: "قرّاض",         confirmed: true, fish: true },
  "mulet-jaune":   { french: "Mulet jaune",             arabic: "ميلة",          confirmed: true, fish: true },
  "mulet-sauteur": { french: "Mulet sauteur",           arabic: "كرشو",          confirmed: true, fish: true },
  mulet:           { french: "Mulet à grosses lèvres",  arabic: "بوري",          confirmed: true, fish: true },
  loup:            { french: "Loup",                    arabic: "قاروص",         confirmed: true, fish: true },
  saupe:           { french: "Saupe",                   arabic: "شلبة",          confirmed: true, fish: true },
  sar:             { french: "Sar",                     arabic: "سرڨي",          confirmed: true, fish: true },
  daurade:         { french: "Daurade",                 arabic: "ورقة / وراطة",  confirmed: true, fish: true },
  marbre:          { french: "Marbré",                  arabic: "منكوس",         confirmed: true, fish: true },
  pataclet:        { french: "Pataclet",                arabic: "سبارس",         confirmed: true, fish: true },
  rouget:          { french: "Rouget",                  arabic: "تريلية",        confirmed: true, fish: true },
  serran:          { french: "Serran",                  arabic: "بورقاش",        confirmed: true, fish: true },
  pageot:          { french: "Pageot",                  arabic: "مرجان",         confirmed: true, fish: true },
  pagre:           { french: "Pagre",                   arabic: "جغالي",         confirmed: true, fish: true },
  seriole:         { french: "Sériole",                 arabic: "بشيليموني",     confirmed: true, fish: true },
  denti:           { french: "Denti",                   arabic: "دنديك",         confirmed: true, fish: true },
  merou:           { french: "Mérou",                   arabic: "مناني",         confirmed: true, fish: true },
  merlan:          { french: "Merlan",                  arabic: "نازلي",         confirmed: true, fish: true },
  requin:          { french: "Requin",                  arabic: "كلب البحر",     confirmed: true, fish: true },
  espadon:         { french: "Espadon",                 arabic: "بوسيف",         confirmed: true, fish: true },
  sole:            { french: "Sole",                    arabic: "مداس",          confirmed: true, fish: true },

  // Other sea life
  hippocampe: { french: "L'hippocampe",       arabic: "حصان البحر",    confirmed: true },
  poulpe:     { french: "Le poulpe",          arabic: "قرنيط",         confirmed: true },

  // The sea floor
  algue:      { french: "L'algue",            arabic: "حشيش البحر",    confirmed: true },
  rocher:     { french: "Le rocher",          arabic: "حجرة",          confirmed: true },
  etoile:     { french: "L'étoile de mer",    arabic: "نجمة البحر",    confirmed: true },
  coffre:     { french: "Le coffre au trésor", arabic: "صندوق الكنز",  confirmed: true },
};
