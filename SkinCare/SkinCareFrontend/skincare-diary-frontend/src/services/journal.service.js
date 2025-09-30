import api from "./api";

const JournalService = {

  getEntryById: (id) => {
    return api.get(`/journal/${id}`);
  },

  getEntriesByUser: (userId) => {
    return api.get(`/journal/user/${userId}`);
  },

  createEntry: (entryData) => {
    return api.post("/journal", entryData);
  },

  updateEntry: (id, entryData) => {
    return api.put(`/journal/${id}`, entryData);
  },

  deleteEntry: (id) => {
    return api.delete(`http//localhost:8080/journal/${id}`);
  }
};

export default JournalService;