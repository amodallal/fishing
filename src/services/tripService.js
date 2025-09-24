import { handleResponse, getAuthHeader } from './_serviceHelpers.js';

const API_BASE_URL = 'http://localhost:5294/api/Trips'; // Ensure this matches your .NET API
const TOKEN_KEY = 'authToken';
// Updated to handle the location filter
export const getAvailableTrips = async (location = '') => {
  const params = new URLSearchParams();
  if (location) {
    params.append('location', location);
  }
 
  const queryString = params.toString();
  const response = await fetch(`${API_BASE_URL}?${queryString}`);
  
  return handleResponse(response);
};

export const getMyTrips = async () => {
  const response = await fetch(`${API_BASE_URL}/my-trips`, {
    headers: getAuthHeader(),
  });
  return handleResponse(response);
};

export const createTrip = async (tripData) => {
  const response = await fetch(API_BASE_URL, {
    method: 'POST',
    headers: getAuthHeader(),
    body: JSON.stringify(tripData),
  });
  return handleResponse(response);
};

export const cancelTrip = async (tripId, data) => {
  const token = localStorage.getItem(TOKEN_KEY); // replace with your actual token key
  if (!token) throw new Error('No authorization token found. Please log in.');

  const response = await fetch(`${API_BASE_URL}/${tripId}/cancel`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(data) // ✅ Send { reason: "some reason" }
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Failed to cancel trip');
  }

  return response.status === 204 ? null : await response.json();
};