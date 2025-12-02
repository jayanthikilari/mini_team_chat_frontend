import { setAuthToken } from '../api';

export const saveAuth = ({ token, user }) => {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  setAuthToken(token);
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  setAuthToken(null);
};

export const getAuth = () => {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  if (token) setAuthToken(token);
  return { token, user: user ? JSON.parse(user) : null };
};
