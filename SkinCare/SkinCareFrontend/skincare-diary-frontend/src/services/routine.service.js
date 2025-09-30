import api from "./api";

const RoutineService = {

  getRoutineById: (id) => {
    return api.get(`/routines/${id}`);
  },

  getRoutinesByUser: (userId) => {
    return api.get(`/routines/user/${userId}`);
  },

  createRoutine: (routineData) => {
    return api.post("/routines", routineData);
  },

  updateRoutine: (id, routineData) => {
    return api.put(`/routines/${id}`, routineData);
  }
};

export default RoutineService;