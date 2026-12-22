// Offline implementation of the app's data service. These are JavaScript
// methods, not proposed HTTP routes. No server or Firebase credentials needed.
import { announcements } from "../data/announcements.js";
import { categories, events } from "../data/events.js";
import { faqs } from "../data/faqs.js";
import { schedule } from "../data/schedule.js";
import { venues } from "../data/venues.js";
import { myTeamId, teams } from "../data/championship.js";

const catalog = { revision: 3, categories, events, schedule, venues, announcements, faqs };

export const festivalApi = {
  // First launch must also work in airplane mode.
  initialCatalog: catalog,

  async getCatalog() {
    return catalog;
  },

  async getStandings() {
    return { teams, myTeamId };
  },

  async registerForEvent(eventId) {
    const slot = schedule.find((item) => item.eventId === eventId);
    if (!slot || !events.some((item) => item.id === eventId)) {
      throw new Error("This event is unavailable.");
    }
    if (slot.endAt <= Date.now()) throw new Error("This event has ended.");
    return { eventId, status: "demo" };
  },

  async getPass() {
    return { type: "demo", qr: "DEMO-BLITZSCHLAG-27-NOT-VALID-FOR-ENTRY" };
  },
};
