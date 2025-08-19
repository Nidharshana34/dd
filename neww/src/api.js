import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:8080/api/auth" });

export const registerUser = async (form) => {
  try {
    const { data } = await API.post("/signup", form);
    return data;
  } catch (err) {
    return { error: err.response?.data || "Register failed" };
  }
};

export const loginUser = async (form) => {
  try {
    const { data } = await API.post("/login", form);
    return data;
  } catch (err) {
    return { error: err.response?.data || "Login failed" };
  }
};
