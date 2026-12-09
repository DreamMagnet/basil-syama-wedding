// ─────────────────────────────────────────────────────────────
//  All the wedding details live here. Edit this file only.
//  Leave a value as "" (or an empty list) to hide that part.
// ─────────────────────────────────────────────────────────────

export const wedding = {
  groom: "Basil",
  bride: "Syama",
  brideTitle: "Dr.", // shown before the bride's name; "" to hide
  // Full names as shown on the invitation
  get brideName() { return [this.brideTitle, this.bride].filter(Boolean).join(" "); },
  monogram: "B & S",
  hashtag: "#BasilWedsSyama", // shown in the photo viewer and on shared story images

  // Shown under the names. Fill in parents later, e.g. "Son of Mr. & Mrs. ..."
  // DUMMY for now: replace with the real names (Malayalam versions are in malayalam.js).
  groomParents: "Son of Mr. Father's Name & Mrs. Mother's Name, House Name, Place",
  brideParents: "Daughter of Mr. Father's Name & Mrs. Mother's Name, House Name, Place",

  tradition: "Jacobite Syrian Christian",
  verse: {
    text: "Therefore what God has joined together, let no one separate.",
    ref: "Mark 10:9",
  },
  invitationLine:
    "With hearts full of joy and the blessings of our families, we request the pleasure of your presence as we begin our life together in holy matrimony.",

  // Countdown counts to this moment (India time).
  dateISO: "2027-01-09T10:30:00+05:30",
  dateDisplay: "Saturday, 9 January 2027",
  dateShort: "09 · 01 · 2027",
  place: "Mazhuvannoor, Kerala", // shown under the date on the first screen

  events: [
    {
      name: "Holy Matrimony",
      subtitle: "Church Wedding Ceremony",
      date: "Saturday, 9 January 2027",
      time: "10:30 AM",
      start: "2027-01-09T10:30:00+05:30",
      end: "2027-01-09T12:15:00+05:30",
      venue: "St. Thomas Jacobite Syrian Cathedral Great Church",
      address: "Mazhuvannoor, South Mazhuvannoor, Kerala",
      mapUrl: "https://maps.app.goo.gl/evDQEFKWESiQVSag6",
      icon: "church",
      dirLabel: "Directions to the church",
    },
    {
      name: "Wedding Reception",
      subtitle: "Lunch & Celebration",
      date: "Saturday, 9 January 2027",
      time: "12:30 PM",
      start: "2027-01-09T12:30:00+05:30",
      end: "2027-01-09T15:30:00+05:30",
      venue: "Rosa Mystica Convention Centre",
      address: "Pattimattom, Ernakulam, Kerala",
      mapUrl: "https://maps.app.goo.gl/H8iYCUc3hz8kRHg99",
      icon: "rings",
      dirLabel: "Directions to the reception",
    },
  ],

  // "The day at a glance" timeline in the Events section.
  timeline: [
    { time: "10:30 AM", title: "Holy Matrimony", note: "St. Thomas Jacobite Syrian Cathedral Great Church, Mazhuvannoor" },
    { time: "12:15 PM", title: "On to the reception", note: "From the church to Rosa Mystica Convention Centre" },
    { time: "12:30 PM", title: "Wedding Reception & Lunch", note: "Rosa Mystica Convention Centre, Pattimattom" },
  ],

  // Soft background music, started when the guest opens the invitation.
  // "" = a gentle built-in melody played by the browser (no file, no copyright issues).
  // To use your own track, put an MP3 in public/ (e.g. public/music.mp3) and set "/music.mp3".
  music: "",

  // "Our Story" section. Replace with your own words (leave text "" to hide the text).
  story: {
    eyebrow: "Our Beginning",
    heading: "Two families, one beautiful beginning",
    text: "What began with the blessings of our families has grown into a bond of love, faith and friendship. With grateful hearts we step into this new chapter together, and we would love for you to be part of the day it begins.",
  },

  // Photos. Until real photos are added, free placeholder photos from Unsplash
  // (https://unsplash.com/license) are used. These are their Unsplash ids; copies
  // are saved in src/assets/images/placeholders by `npm run placeholders`.
  // To use your own photo, drop a file into src/assets/images with the matching
  // name (hero.jpg, couple.jpg, quote.jpg, gallery/01.jpg …): a real file always
  // wins over the placeholder.
  placeholders: {
    hero: "photo-1715285978388-312252ee23de",
    couple: "photo-1715285977526-5574f70b0d3d",
    quote: "photo-1715285977619-6d9357168f46",
    gallery: [
      "photo-1715285977649-4a83c0820399",
      "photo-1682933766299-81bf6fc4f2cb",
      "photo-1715285977818-7bf580da7eeb",
      "photo-1671852781674-c7dca34a1964",
      "photo-1715285977515-6189c899f181",
      "photo-1715285977693-17abd2c08f9e",
    ],
  },

  // Optional sections. Empty = hidden.
  // DUMMY for now: put your Google Form link, reply-by date and real contacts here.
  rsvpUrl: "https://forms.gle/replace-with-your-form", // e.g. a Google Form link
  rsvpBy: "25 December 2026",
  contacts: [
    { name: "Contact Name", role: "Groom's family", phone: "+91 90000 00000" },
    { name: "Contact Name", role: "Bride's family", phone: "+91 90000 00001" },
  ],
  withLoveFrom: "",

  closingQuote: {
    text: "Love is patient, love is kind. It always protects, always trusts, always hopes, always perseveres.",
    ref: "1 Corinthians 13:4, 7",
  },

  site: {
    title: "Basil & Dr. Syama · Wedding Invitation",
    description: "Join us as Basil & Dr. Syama are united in holy matrimony on 9 January 2027.",
    // Set to your final address once the domain is chosen.
    // A build can override it, e.g. SITE_URL=https://other-address npm run build
    url: (typeof process !== "undefined" && process.env?.SITE_URL) || "https://basilwedssyama.pages.dev",
  },
};
