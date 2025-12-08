// src/api/auth.js
import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api"; // change this

export const loginApi = async (email, password) => {
  const response = await axios.post(`${API_BASE_URL}/auth/login`, {
    email,
    password,
  });

  return response.data; // { user, token }
};
