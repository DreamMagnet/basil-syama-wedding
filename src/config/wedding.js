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

  // Shown under the names. Fill in parents later, e.g. "Son of Mr. & Mrs. ..."
  groomParents: "",
  brideParents: "",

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
    },
  ],

  // Optional sections. Empty = hidden.
  story: "",
  rsvpUrl: "", // e.g. a Google Form link
  rsvpBy: "",
  contacts: [
    // { name: "Name", role: "Groom's family", phone: "+91 90000 00000" },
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
    url: "https://basil-syama-wedding.pages.dev",
  },
};
