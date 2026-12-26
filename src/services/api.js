import { announcements } from "../data/announcements.js";
import { categories, events } from "../data/events.js";
import { faqs } from "../data/faqs.js";
import { schedule } from "../data/schedule.js";
import { venues } from "../data/venues.js";

const catalog = { revision: 4, confirmed: false, categories, events, schedule, venues, announcements, faqs };

export const festivalApi = {
  // First launch must also work in airplane mode.
  initialCatalog: catalog,

  async getCatalog() {
    return catalog;
  },

  async getStandings() {
    return { teams: [], myTeamId: null };
  },
};
