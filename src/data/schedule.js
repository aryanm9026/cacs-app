export const timeZone = "Asia/Kolkata";
export const mockDates = ["2027-02-05", "2027-02-06", "2027-02-07"];

/** One slot per event. Local Jaipur times become UTC milliseconds for comparisons and alarms. */
function slot(eventId, day, venueId, start, end) {
  const at = (time) => Date.parse(mockDates[day - 1] + "T" + time + ":00+05:30");
  return { id: eventId, eventId, venueId, day, startAt: at(start), endAt: at(end) };
}

export const schedule = [
  slot("beat-lab", 1, "vltc", "10:00", "12:00"),
  slot("tamasha", 1, "prabha-bhawan", "11:00", "13:00"),
  slot("mnit-hustle", 1, "oat", "14:30", "16:00"),
  slot("panache", 1, "oat", "16:30", "18:30"),
  slot("pronites", 1, "central-lawn", "19:30", "22:00"),
  slot("maze-run", 2, "central-lawn", "09:30", "12:30"),
  slot("byte-blitz", 2, "vltc", "10:30", "12:00"),
  slot("rangbhoomi", 2, "prabha-bhawan", "13:00", "16:00"),
  slot("battle-of-bands", 2, "oat", "15:30", "18:30"),
  slot("neon-maze", 2, "central-lawn", "19:30", "22:00"),
  slot("street-foundations", 3, "oat", "10:00", "11:30"),
  slot("pixel-duel", 3, "vltc", "11:00", "14:00"),
  slot("open-mic", 3, "prabha-bhawan", "12:00", "13:30"),
  slot("ramba-samba", 3, "oat", "15:00", "18:00"),
  slot("closing-night", 3, "central-lawn", "19:30", "22:00"),
];
