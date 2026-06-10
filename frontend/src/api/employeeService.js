// Employee + department API calls. UI components call these and never touch
// axios directly (clean separation of services).
import axiosClient from "./axiosClient";

export const employeeService = {
  async getAll() {
    const { data } = await axiosClient.get("/api/employees");
    return data;
  },
  async getById(id) {
    const { data } = await axiosClient.get(`/api/employees/${id}`);
    return data;
  },
  async create(payload) {
    const { data } = await axiosClient.post("/api/employees", payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await axiosClient.put(`/api/employees/${id}`, payload);
    return data;
  },
  async remove(id) {
    await axiosClient.delete(`/api/employees/${id}`);
  },
  async getDepartments() {
    const { data } = await axiosClient.get("/api/departments");
    return data;
  },
};
