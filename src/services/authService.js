import { jwtDecode } from 'jwt-decode';

const TOKEN_KEY = 'authToken';

export const login = async (email, password) => {
  // Use the correct port for your .NET API
  const response = await fetch('http://localhost:5294/api/Auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error('Login failed. Please check your credentials.');
  }

  const data = await response.json();
  localStorage.setItem(TOKEN_KEY, data.token);
  return data;
};

export const registerGuest = async (fullName, email, password) => {
    const response = await fetch(`http://localhost:5294/api/Auth/register-guest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password }),
    });

    if (!response.ok) {
        throw new Error('Registration failed.');
    }

    return await response.json();
};

export const logout = () => {
  localStorage.removeItem(TOKEN_KEY);
};

// This version is more robust and will not crash the app.
export const getCurrentUser = () => {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      return null;
    }
    // jwtDecode will throw an error if the token is invalid or expired.
    const decodedToken = jwtDecode(token);

    // Check if the token is expired
    if (decodedToken.exp * 1000 < Date.now()) {
      logout(); // Clean up expired token
      return null;
    }

    return {
      id: decodedToken.nameid,
      email: decodedToken.email,
      FullName: decodedToken.FullName,
      role: decodedToken.role,
    };
  } catch (error) {
    // If any error occurs (e.g., invalid token), treat the user as logged out.
    console.error("Failed to decode token:", error);
    logout();
    return null;
  }
};

