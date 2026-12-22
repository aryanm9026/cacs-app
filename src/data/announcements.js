/** Mock broadcasts. Saved-event notices are matched by eventId. */
export const announcements = [
  {
    id: "gates", type: "urgent", title: "Main stage entry",
    body: "Keep your fest pass and college ID ready at the Central Lawn gate.",
    eventId: "pronites", publishedAt: Date.parse("2027-02-05T17:30:00+05:30"),
  },
  {
    id: "soundcheck", type: "saved-events", title: "Panache check-in",
    body: "Teams should report to the OAT desk by 4 pm for the runway check.",
    eventId: "panache", publishedAt: Date.parse("2027-02-05T14:00:00+05:30"),
  },
  {
    id: "opening", type: "pro-nights", title: "Opening Night at Central Lawn",
    body: "Gates open at 6:30 pm. The opening set begins at 7:30 pm.",
    eventId: "pronites", publishedAt: Date.parse("2027-02-05T12:00:00+05:30"),
  },
  {
    id: "hustle-venue", type: "urgent", title: "MNIT Hustle moves to OAT",
    body: "The rap battle will take place at the Open Air Theatre at 2:30 pm.",
    eventId: "mnit-hustle", publishedAt: Date.parse("2027-02-05T10:00:00+05:30"),
  },
];
