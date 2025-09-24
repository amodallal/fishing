const API_BASE_URL = 'http://localhost:5294/api/Boats'; // Make sure this port matches your .NET API port
const TOKEN_KEY = 'authToken';

/**
 * A helper function to get the auth token from localStorage.
 * @returns {string|null} The auth token.
 */
const getToken = () => localStorage.getItem(TOKEN_KEY);

/**
 * Fetches the boats owned by the currently logged-in captain.
 * @returns {Promise<Array>} A list of the captain's boats.
 */
/*export const getMyBoats = async () => {
    const token = getToken();
    if (!token) throw new Error('No authorization token found.');

    const response = await fetch(API_BASE_URL, {
        headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
        throw new Error("Failed to fetch captain's boats.");
    }
    return await response.json();
};*/

export const getMyBoats = async () => {
    const token = getToken();
    if (!token) throw new Error('No authorization token found.');

    // MODIFIED: Appended '/MyBoats' to the URL to call the correct endpoint
    const response = await fetch(`${API_BASE_URL}/MyBoats`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
        // Attempt to get a more specific error message from the backend
        const errorData = await response.json().catch(() => null);
        const errorMessage = errorData?.message || "Failed to fetch captain's boats.";
        throw new Error(errorMessage);
    }
    return await response.json();
};

/**
 * Creates a new boat for the logged-in captain.
 * @param {string} name - The name of the boat.
 * @param {number} capacity - The capacity of the boat.
 * @returns {Promise<object>} The newly created boat object.
 */
export const createBoat = async (name, capacity) => {
    const token = getToken();
    if (!token) throw new Error('No authorization token found.');

    const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, capacity })
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.title || 'Failed to create boat.');
    }
    return await response.json();
};

