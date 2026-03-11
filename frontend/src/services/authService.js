import API from "../api/axios";

export const loginUser = async (email, password) => {
  const { data } = await API.post("/users/login", { email, password });

  if (data?.data?.token) {
    localStorage.setItem("token", data.data.token);
    localStorage.setItem("user", JSON.stringify(data.data));
  }

  return data.data;
};

export const registerUser = async (userData) => {
  const { data } = await API.post("/users/register", userData);
  const result = data?.data;
  if (result?.token) {
    localStorage.setItem("token", result.token);
    localStorage.setItem("user", JSON.stringify(result));
  }
  return result;
};

export const getProfile = async () => {
  const { data } = await API.get("/users/profile");
  return data.data;
};

export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};
