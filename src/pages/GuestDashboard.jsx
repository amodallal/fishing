import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout } from '../services/authService.js';
import { getAvailableTrips } from '../services/tripService.js';
import { createReservation, getMyReservations, cancelReservation } from '../services/reservationService.js';
import Modal from '../components/Modal.jsx';

// Import location images
import RivieraImg from '../assets/Riviera.jpeg';
import JouniehIMG from '../assets/jounieh.jpeg';
import DaouraIMG from '../assets/daoura.jpeg';
import AmchitIMG from '../assets/amchit.jpeg';
// Import the new background image
import background from '../assets/background.jpeg';

// Map each location to its own image
const locationImages = {
  Riviera: RivieraImg,
  Jounieh: JouniehIMG,
  Daoura: DaouraIMG,
  Amchit: AmchitIMG,
 // Byblos: ByblosImg,
//  Tripoli: TripoliImg,
//  Saida: SaidaImg,
};

function GuestDashboard({ user, onLogout }) {
  const navigate = useNavigate();
  const [availableTrips, setAvailableTrips] = useState([]);
  const [myReservations, setMyReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [viewMode, setViewMode] = useState('locations');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [uniqueLocations, setUniqueLocations] = useState([]);

  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [bookingStatus, setBookingStatus] = useState({ error: '', success: '' });
  const [isBooking, setIsBooking] = useState(false);

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);

  const filteredTrips = selectedLocation
    ? availableTrips.filter(trip => trip.location === selectedLocation)
    : availableTrips;

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      const [fetchedAvailableTrips, fetchedMyReservations] = await Promise.all([
        getAvailableTrips(),
        getMyReservations(),
      ]);

      const reservedTripIds = new Set(fetchedMyReservations.map(res => res.trip.id));
      const filteredTrips = fetchedAvailableTrips.filter(trip => !reservedTripIds.has(trip.id));

      setAvailableTrips(filteredTrips);
      setMyReservations(fetchedMyReservations);

      const locations = [...new Set(filteredTrips.map(trip => trip.location))];
      setUniqueLocations(locations);
    } catch (err) {
      setError('Failed to load data. Please try again later.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const handleLogout = () => {
    logout();
    if (onLogout) onLogout();
    navigate('/auth', { replace: true });
  };

  const handleSelectLocation = (location) => {
    setSelectedLocation(location);
    setViewMode('trips');
  };

  const handleGoBack = () => {
    setSelectedLocation(null);
    setViewMode('locations');
  };

  const handleOpenBookingModal = (trip) => {
    setSelectedTrip(trip);
    setBookingStatus({ error: '', success: '' });
    setIsBookingModalOpen(true);
  };

  const handleCloseBookingModal = () => {
    setIsBookingModalOpen(false);
    setSelectedTrip(null);
  };

  const handleBookingConfirm = async () => {
    if (!selectedTrip) return;
    setIsBooking(true);
    setBookingStatus({ error: '', success: '' });
    try {
      await createReservation(selectedTrip.id, selectedTrip.capacity);
      setBookingStatus({ success: `Successfully booked the trip to ${selectedTrip.location}!` });
      fetchData();
      setTimeout(() => handleCloseBookingModal(), 2000);
    } catch (err) {
      setBookingStatus({ error: err.message });
    } finally {
      setIsBooking(false);
    }
  };

  const handleOpenCancelModal = (reservation) => {
    setSelectedReservation(reservation);
    setIsCancelModalOpen(true);
  };

  const handleCloseCancelModal = () => {
    setIsCancelModalOpen(false);
    setSelectedReservation(null);
  };

  const handleCancelConfirm = async () => {
    if (!selectedReservation) return;
    try {
      await cancelReservation(selectedReservation.id);
      handleCloseCancelModal();
      fetchData();
    } catch (err) {
      console.error('Failed to cancel reservation:', err);
      setBookingStatus({ error: 'Could not cancel the reservation. Please try again.' });
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">
        Loading user data...
      </div>
    );
  }

return (
  <div
    className="min-h-screen text-white font-sans bg-cover bg-center bg-no-repeat"
    style={{
      backgroundImage: `url(${background})`,
      backgroundAttachment: 'fixed',
    }}
  >
    {/* Overlay */}
    <div className="min-h-screen bg-gray-900 bg-opacity-70">
      <header className="bg-gray-800 bg-opacity-80 shadow-md sticky top-0 z-10">
        <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-blue-400">Fishing Lebanon</h1>
          <div className="flex items-center space-x-4">
            <span className="hidden sm:block">Welcome, {user.fullName}!</span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md text-sm font-medium transition duration-300"
            >
              Logout
            </button>
          </div>
        </nav>
      </header>

      <main className="container mx-auto px-6 py-8">
        {/* Hero sentence */}
        <h2 className="text-4xl font-extrabold text-center mb-12 text-blue-300 drop-shadow-lg">
          Book Your Fishing Adventure
        </h2>
          {/* Reservations */}
          <h2 className="text-3xl font-bold mb-6 text-center">My Reservations</h2>
          {loading && <p className="text-center text-lg">Loading reservations...</p>}
          {!loading && myReservations.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
              {myReservations.map(res => (
                <div
                  key={res.id}
                  className="bg-gray-800 rounded-lg shadow-lg p-6 border-l-4 border-green-500"
                >
                  <h3 className="text-xl font-semibold text-green-400 mb-2">
                    {res.trip?.location || 'N/A'}
                  </h3>
                  <p className="text-gray-400 mb-1">
                    <span className="font-medium text-gray-300">Captain:</span>{' '}
                    {res.trip?.captainName || 'N/A'}
                  </p>
                  <p className="text-gray-400 mb-1">
                    <span className="font-medium text-gray-300">Date:</span>{' '}
                    {res.trip ? new Date(res.trip.date).toLocaleDateString() : 'N/A'}
                  </p>
                  <p className="text-gray-400 mb-4">
                    <span className="font-medium text-gray-300">Seats:</span>{' '}
                    {res.trip?.capacity || 'N/A'}
                  </p>
                <p className="text-gray-400 mb-1">
                  <span className="font-medium text-gray-300">Price:</span>{' '}
                  {res.trip ? `$${res.trip.price}` : 'N/A'}
                 </p>
                  <button
                    onClick={() => handleOpenCancelModal(res)}
                    className="w-full mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-md font-semibold transition duration-300"
                  >
                    Cancel Reservation
                  </button>
                </div>
              ))}
            </div>
          )}
          {!loading && myReservations.length === 0 && (
            <p className="text-center text-gray-400 mb-12">You have no upcoming reservations.</p>
          )}

          {/* Locations */}
          {viewMode === 'locations' && (
            <>
              <h2 className="text-3xl font-bold mb-6 text-center">Explore by Location</h2>
              {loading && <p className="text-center text-lg">Loading locations...</p>}
              {!loading && !error && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  {uniqueLocations.length > 0 ? (
                    uniqueLocations.map(location => (
                      <div
                        key={location}
                        onClick={() => handleSelectLocation(location)}
                        className="bg-gray-800 rounded-lg shadow-lg overflow-hidden cursor-pointer hover:shadow-blue-400/20 hover:scale-105 transition-all duration-300"
                      >
                        {locationImages[location] && (
                          <img
                            src={locationImages[location]}
                            alt={location}
                            className="w-full h-40 object-cover"
                          />
                        )}
                        <div className="p-4 text-center">
                          <h3 className="text-xl font-semibold text-blue-400 mb-2">{location}</h3>
                          <p className="text-gray-400 text-sm">View Trips</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="col-span-full text-center text-gray-400 text-lg mt-8">
                      No available trips to display. Check back later!
                    </p>
                  )}
                </div>
              )}
            </>
          )}

          {/* Trips */}
          {viewMode === 'trips' && (
            <>
              <div className="flex justify-between items-center mb-6">
                <button
                  onClick={handleGoBack}
                  className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-md font-semibold transition duration-300 flex items-center"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4 mr-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Go Back
                </button>
                <h2 className="text-3xl font-bold text-center flex-grow">
                  Trips in {selectedLocation}
                </h2>
              </div>
              {loading && <p className="text-center text-lg">Loading trips...</p>}
              {error && <p className="text-center text-red-400 font-semibold">{error}</p>}
              {!loading && !error && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredTrips.length > 0 ? (
                    filteredTrips.map(trip => (
                      <div
                        key={trip.id}
                        className="bg-gray-800 rounded-lg shadow-lg p-6 flex flex-col justify-between hover:shadow-blue-400/20 hover:scale-105 transition-all duration-300"
                      >
                        <div>
                          <h3 className="text-xl font-semibold text-blue-400 mb-2">
                            {trip.location}
                          </h3>
                          <p className="text-gray-400 mb-1">
                            <span className="font-medium text-gray-300">Captain:</span>{' '}
                            {trip.captain?.fullName || 'N/A'}
                          </p>
                          <p className="text-gray-400 mb-1">
                            <span className="font-medium text-gray-300">Boat:</span>{' '}
                            {trip.boat?.name || 'N/A'}
                          </p>
                         <p className="text-gray-400 mb-1">
                            <span className="font-medium text-gray-300">Date:</span>{' '}
                            {new Date(trip.date).toLocaleDateString() +
                              ' ' +
                              new Date(trip.date).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                          </p>
                          <p className="text-gray-400 mb-4">
                            <span className="font-medium text-gray-300">Trip Capacity:</span>{' '}
                            {trip.capacity}
                          </p>
                            <p className="text-gray-400 mb-1">
                              <span className="font-medium text-gray-300">Price:</span>{' '}
                              {trip.price ? `$${trip.price}` : 'N/A'}
                            </p>
                        </div>
                        <button
                          onClick={() => handleOpenBookingModal(trip)}
                          className="w-full mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-md font-semibold transition duration-300 disabled:bg-gray-500"
                          disabled={trip.capacity === 0}
                        >
                          {trip.capacity > 0 ? 'Book Now' : 'Fully Booked'}
                        </button>
                      </div>
                    ))
                  ) : (
                    <p className="col-span-full text-center text-gray-400 text-lg mt-8">
                      No available trips for this location.
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </main>

        {/* Booking Modal */}
        <Modal isOpen={isBookingModalOpen} onClose={handleCloseBookingModal} title="Confirm Reservation">
          <div>
            {!bookingStatus.success && (
              <p className="text-gray-300 mb-6 text-center">
                Book all {selectedTrip?.capacity} seats for the trip to{' '}
                <span className="font-bold text-white">{selectedTrip?.location}</span>?
              </p>
            )}
            {bookingStatus.error && (
              <p className="text-sm text-red-400 text-center mb-4">{bookingStatus.error}</p>
            )}
            {bookingStatus.success && (
              <p className="text-sm text-green-400 text-center mb-4">{bookingStatus.success}</p>
            )}
            {!bookingStatus.success && (
              <div className="flex justify-end space-x-4">
                <button
                  onClick={handleCloseBookingModal}
                  className="px-4 py-2 font-semibold text-white bg-gray-600 rounded-md hover:bg-gray-700"
                  disabled={isBooking}
                >
                  Cancel
                </button>
                <button
                  onClick={handleBookingConfirm}
                  className="px-4 py-2 font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-400"
                  disabled={isBooking}
                >
                  {isBooking ? 'Booking...' : 'Confirm'}
                </button>
              </div>
            )}
          </div>
        </Modal>

        {/* Cancellation Modal */}
        <Modal isOpen={isCancelModalOpen} onClose={handleCloseCancelModal} title="Cancel Reservation">
          <div>
            <p className="text-gray-300 mb-6 text-center">
              Are you sure you want to cancel your reservation for the trip to{' '}
              <span className="font-bold text-white">{selectedReservation?.trip?.location}</span>?
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={handleCloseCancelModal}
                className="px-4 py-2 font-semibold text-white bg-gray-600 rounded-md hover:bg-gray-700"
              >
                No, Keep It
              </button>
              <button
                onClick={handleCancelConfirm}
                className="px-4 py-2 font-semibold text-white bg-red-600 rounded-md hover:bg-red-700"
              >
                Yes, Cancel
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
}

export default GuestDashboard;