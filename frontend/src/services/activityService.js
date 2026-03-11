import API from "../api/axios";

export const fetchActivities = async (params) => {
  const { data } = await API.get("/activities", { params });
  return data.data;
};

export const fetchActivityUsers = async () => {
  const { data } = await API.get("/activities/users");
  return data.data;
};

export const fetchActivityStats = async () => {
  const { data } = await API.get("/activities/stats");
  return data.data;
};
