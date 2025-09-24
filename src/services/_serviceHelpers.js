const TOKEN_KEY = 'authToken';

export const getAuthHeader = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };
};

export const handleResponse = async (response) => {
  if (!response.ok) {
    // Try to get a meaningful error message from the body
    const errorText = await response.text();
    throw new Error(errorText || `HTTP error! status: ${response.status}`);
  }
  // Check if response has content before trying to parse JSON
  const text = await response.text();
  return text ? JSON.parse(text) : {};
};
