
const API_BASE_URL = 'http://localhost:5294/api/Reservations'; // Adjust port if necessary
const TOKEN_KEY = 'authToken';

/**
 * Creates a reservation for a specific trip.
 * @param {number} tripId - The ID of the trip to book.
 * @param {number} numberOfSeats - The number of seats to reserve.
 * @returns {Promise<any>} The created reservation object.
 */
export const createReservation = async (tripId, numberOfSeats) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
        throw new Error('No authorization token found. Please log in.');
    }

    const response = await fetch(`${API_BASE_URL}/trip/${tripId}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ numberOfSeats }),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.title || 'Failed to create reservation.');
    }

    return await response.json();
};

/**
 * Fetches all reservations for the currently logged-in guest.
 * @returns {Promise<Array<any>>} An array of the guest's reservation objects.
 */
export const getMyReservations = async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
        return []; // Return empty array if not logged in
    }

    const response = await fetch(`${API_BASE_URL}/my-reservations`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error('Failed to fetch reservations.');
    }

    return await response.json();
};

/**
 * Cancels a reservation for the currently logged-in guest.
 * @param {number} reservationId - The ID of the reservation to cancel.
 * @returns {Promise<void>}
 */
export const cancelReservation = async (reservationId) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
        throw new Error('No authorization token found. Please log in.');
    }

    const response = await fetch(`${API_BASE_URL}/${reservationId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error('Failed to cancel reservation.');
    }
};

// ✅ New anonymous reservation call
/**
 * Creates a reservation without requiring login (guest booking).
 * @param {Object} reservationData - Guest reservation details.
 * @param {number} reservationData.tripId - The ID of the trip.
 * @param {number} reservationData.numberOfSeats - Number of seats.
 * @param {string} reservationData.guestName - Guest full name.
 * @param {string} reservationData.guestEmail - Guest email.
 * @param {string} reservationData.guestPhone - Guest phone number.
 * @returns {Promise<any>} The created reservation object.
 */
export const createAnonymousReservation = async (reservationData) => {
  const response = await fetch(`${API_BASE_URL}/guest/trip/${reservationData.tripId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      numberOfSeats: reservationData.numberOfSeats,
      guestName: reservationData.guestName,
      guestEmail: reservationData.guestEmail,
      guestPhone: reservationData.guestPhone
    }),
  });

  if (!response.ok) {
    let errorMessage = 'Failed to create anonymous reservation.';
    try {
      const errorData = await response.json();
      errorMessage = errorData.title || errorData.message || errorMessage;
    } catch (_) {}
    throw new Error(errorMessage);
  }

  return await response.json();
};

// Cancel a reservation as captain
export const captainCancelReservation = async (reservationId) => {
    const token = localStorage.getItem(TOKEN_KEY); // assuming captain is logged in
    if (!token) throw new Error('No authorization token found. Please log in.');

    const response = await fetch(`${API_BASE_URL}/${reservationId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to cancel reservation: ${errorText}`);
    }
};



