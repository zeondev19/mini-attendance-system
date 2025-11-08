interface User {
  id: number;
  email: string;
  name: string;
  role: string;
}

// Store JWT token in localStorage
export const setToken = (token: string): void => {
  localStorage.setItem('token', token);
};

// Retrieve JWT token from localStorage
export const getToken = (): string | null => {
  return localStorage.getItem('token');
};

// Remove JWT token from localStorage
export const removeToken = (): void => {
  localStorage.removeItem('token');
};

// Store user information in localStorage
export const setUser = (user: User): void => {
  localStorage.setItem('user', JSON.stringify(user));
};

// Retrieve user information from localStorage
export const getUser = (): User | null => {
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;
  
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

// Remove user information from localStorage
export const removeUser = (): void => {
  localStorage.removeItem('user');
};

// Check if user is authenticated
export const isAuthenticated = (): boolean => {
  return !!getToken();
};

// Clear all authentication data
export const clearAuth = (): void => {
  removeToken();
  removeUser();
};
