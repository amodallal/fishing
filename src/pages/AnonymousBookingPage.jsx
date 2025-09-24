import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAvailableTrips } from '../services/tripService.js';
import { createAnonymousReservation } from '../services/reservationService.js';
import Modal from '../components/Modal.jsx';

// Import location images
import RivieraImg from '../assets/Riviera.jpeg';
import JouniehIMG from '../assets/jounieh.jpeg';
import DaouraIMG from '../assets/daoura.jpeg';
import AmchitIMG from '../assets/amchit.jpeg';
import background from '../assets/background.jpeg';

const locationImages = {
  Riviera: RivieraImg,
  Jounieh: JouniehIMG,
  Daoura: DaouraIMG,
  Amchit: AmchitIMG,
};

function AnonymousBookingPage() {
  const navigate = useNavigate();
  const [availableTrips, setAvailableTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [viewMode, setViewMode] = useState('locations');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [uniqueLocations, setUniqueLocations] = useState([]);

  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [bookingStatus, setBookingStatus] = useState({ error: '', success: '' });
  const [isBooking, setIsBooking] = useState(false);

  const [guestInfo, setGuestInfo] = useState({ name: '', email: '', phone: '' });

  const filteredTrips = selectedLocation
    ? availableTrips.filter(trip => trip.location === selectedLocation)
    : availableTrips;

  const fetchData = async () => {
    try {
      setLoading(true);
      const fetchedTrips = await getAvailableTrips();
      setAvailableTrips(fetchedTrips);
      const locations = [...new Set(fetchedTrips.map(trip => trip.location))];
      setUniqueLocations(locations);
    } catch (err) {
      console.error(err);
      setError('Failed to load trips. Try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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
    setGuestInfo({ name: '', email: '', phone: '' });
    setIsBookingModalOpen(true);
  };

  const handleCloseBookingModal = () => {
    setIsBookingModalOpen(false);
    setSelectedTrip(null);
  };

  const handleBookingConfirm = async () => {
    if (!selectedTrip) return;
    if (!guestInfo.name || !guestInfo.email || !guestInfo.phone) {
      setBookingStatus({ error: 'Please fill in all your details.' });
      return;
    }

    setIsBooking(true);
    setBookingStatus({ error: '', success: '' });
    try {
      await createAnonymousReservation({
        tripId: selectedTrip.id,
        numberOfSeats: selectedTrip.capacity,
        guestName: guestInfo.name,
        guestEmail: guestInfo.email,
        guestPhone: guestInfo.phone
      });
      setBookingStatus({ success: `Successfully booked the trip to ${selectedTrip.location}!` });
      fetchData();
      setTimeout(() => handleCloseBookingModal(), 2000);
    } catch (err) {
      setBookingStatus({ error: err.message });
    } finally {
      setIsBooking(false);
    }
  };
 
  return (
    <div
      className="min-h-screen text-white font-sans bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `url(${background})`, backgroundAttachment: 'fixed' }}
    >
      <div className="min-h-screen bg-gray-900 bg-opacity-70">
        <header className="bg-gray-800 bg-opacity-80 shadow-md sticky top-0 z-10">
          <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
            <h1 className="text-xl font-bold text-cyan-400">Marzouqa cruises</h1>
          </nav>
        </header>

        <main className="container mx-auto px-6 py-8">
          <h2 className="text-4xl font-extrabold text-center mb-12 text-cyan-300 drop-shadow-lg">
            Book Your Fishing Adventure
          </h2>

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
                          <img src={locationImages[location]} alt={location} className="w-full h-40 object-cover" />
                        )}
                        <div className="p-4 text-center">
                          <h3 className="text-xl font-semibold text-cyan-400 mb-2">{location}</h3>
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
                  className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-md font-semibold transition duration-300"
                >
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
                  {/* Boat Image */}
                  {trip.boat && (
                    <img
                      src={`/boats/${trip.boat.name}.JPG`}
                      alt={trip.boat.name}
                                            style={{
                        width: "100%",      // take full width of container
                        height: "auto",     // keep aspect ratio
                        objectFit: "cover", // crop if needed
                        borderRadius: "8px" // optional styling
                      }}
                      className="w-full h-40 object-cover rounded-md mb-4"
                      onError={(e) => (e.target.src = "/boats/default.jpg")} // fallback if not found
                    />
                  )}

                  <div>
                    <h3 className="text-xl font-semibold text-cyan-400 mb-2">{trip.location}</h3>
                    <p className="text-gray-400 mb-1">
                      <span className="font-medium text-gray-300">Boat:</span> {trip.boat?.name || "N/A"}
                    </p>
                    <p className="text-gray-400 mb-1">
                      <span className="font-medium text-gray-300">Captain:</span> {trip.captain?.fullName || "N/A"}
                    </p>
                    <p className="text-gray-400 mb-1">
                      <span className="font-medium text-gray-300">Date:</span>{" "}
                      {new Date(trip.date).toLocaleDateString()}{" "}
                      {new Date(trip.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                    <p className="text-gray-400 mb-1">
                      <span className="font-medium text-gray-300">Seats:</span> {trip.capacity}
                    </p>
                    <p className="text-gray-400 mb-1">
                      <span className="font-medium text-gray-300">Price:</span>{" "}
                      {trip.price ? `$${trip.price}` : "N/A"}
                    </p>
                  </div>

                  <button
                    onClick={() => handleOpenBookingModal(trip)}
                    className="w-full mt-4 px-4 py-2 bg-cyan-600 hover:bg-blue-700 rounded-md font-semibold transition duration-300 disabled:bg-gray-500"
                    disabled={trip.capacity === 0}
                  >
                    {trip.capacity > 0 ? "Book Now" : "Fully Booked"}
                  </button>
                </div>
              ))
                  ) : (
                    <p className="col-span-full text-center text-gray-400 text-lg mt-8">No trips available for this location.</p>
                  )}
                </div>
              )}
            </>
          )}
        </main>
          
        {/* Booking Modal */}
        <Modal isOpen={isBookingModalOpen} onClose={handleCloseBookingModal} title="Anonymous Reservation">
          <div>
            {!bookingStatus.success && selectedTrip && (
              <>
                <p className="text-gray-300 mb-4 text-center">
                  Book {selectedTrip.capacity} seats for the trip to{' '}
                  <span className="font-bold text-white">{selectedTrip.location}</span>?
                </p>
                <div className="flex flex-col space-y-3 mb-4">
                  <input
                    type="text"
                    placeholder="Full Name"
                    className="p-2 rounded-md text-black"
                    value={guestInfo.name}
                    onChange={(e) => setGuestInfo({ ...guestInfo, name: e.target.value })}
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    className="p-2 rounded-md text-black"
                    value={guestInfo.email}
                    onChange={(e) => setGuestInfo({ ...guestInfo, email: e.target.value })}
                  />
                  <input
                    type="tel"
                    placeholder="Phone"
                    className="p-2 rounded-md text-black"
                    value={guestInfo.phone}
                    onChange={(e) => setGuestInfo({ ...guestInfo, phone: e.target.value })}
                  />
                </div>
              </>
            )}
            {bookingStatus.error && <p className="text-sm text-red-400 text-center mb-4">{bookingStatus.error}</p>}
            {bookingStatus.success && <p className="text-sm text-green-400 text-center mb-4">{bookingStatus.success}</p>}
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
      </div>
    </div>
  );
}

export default AnonymousBookingPage;
