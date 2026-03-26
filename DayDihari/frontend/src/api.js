import axios from 'axios';

const API_URL = 'http://127.0.0.1:5000';

export const signup = (userData) => {
  return axios.post(`${API_URL}/signup`, userData);
};

export const login = (userData) => {
  return axios.post(`${API_URL}/login`, userData);
};

export const addExpense = (expenseData) => {
  return axios.post(`${API_URL}/expense`, expenseData);
};

export const getExpensesByUser = (userId) => {
  return axios.get(`${API_URL}/expense/user/${userId}`);
};

export const updateExpense = (expenseId, expenseData) => {
  return axios.put(`${API_URL}/expense/${expenseId}`, expenseData);
};

export const deleteExpense = (expenseId) => {
  return axios.delete(`${API_URL}/expense/${expenseId}`);
};
