import React, { useState, useEffect } from 'react';
import { getMyBoats, createBoat } from '/src/services/boatService.js';
import { getMyTrips, createTrip } from '/src/services/tripService.js';
import Modal from '/src/components/Modal.jsx';
import { logout } from '/src/services/authService.js';
import { useNavigate } from 'react-router-dom';
import { captainCancelReservation } from '../services/reservationService';
import { cancelTrip } from '../services/tripService';
function CaptainDashboard({ user, onLogout }) {
    const navigate = useNavigate();
    const [myBoats, setMyBoats] = useState([]);
    const [myTrips, setMyTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // State for modals
    const [isBoatModalOpen, setIsBoatModalOpen] = useState(false);
    const [isTripModalOpen, setIsTripModalOpen] = useState(false);

    // Form state for new boat/trip
    const [newBoatName, setNewBoatName] = useState('');
    const [newBoatCapacity, setNewBoatCapacity] = useState('');
    const [newTripLocation, setNewTripLocation] = useState('');
    const [newTripDate, setNewTripDate] = useState('');
    const [newTripPrice, setNewTripPrice] = useState('');
    const [newTripCapacity, setNewTripCapacity] = useState('');
    const [selectedBoatId, setSelectedBoatId] = useState('');

    const loadDashboardData = async () => {
        try {
            setLoading(true);
            setError('');
            const [boats, trips] = await Promise.all([
                getMyBoats(),
                getMyTrips()
            ]);
            setMyBoats(boats);
            setMyTrips(trips);
        } catch (err) {
            setError('Failed to load dashboard data. Please refresh the page.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboardData();
    }, []);

    const handleLogout = () => {
        logout();
        if (onLogout) onLogout();
        navigate('/auth', { replace: true });
    };

    const handleAddBoat = async (e) => {
        e.preventDefault();
        try {
            await createBoat({ name: newBoatName, capacity: parseInt(newBoatCapacity, 10) });
            setIsBoatModalOpen(false);
            setNewBoatName('');
            setNewBoatCapacity('');
            loadDashboardData(); // Refresh data
        } catch (err) {
            console.error("Failed to add boat:", err);
            // In a real app, show this error in the modal
        }
    };

    const handleAddTrip = async (e) => {
        e.preventDefault();
        try {
            const tripData = {
                location: newTripLocation,
                date: newTripDate,
                price: parseFloat(newTripPrice),
                capacity: parseInt(newTripCapacity, 10),
                boatId: selectedBoatId ? parseInt(selectedBoatId, 10) : null,
            };
            await createTrip(tripData);
            setIsTripModalOpen(false);
            // Reset form
            setNewTripLocation('');
            setNewTripDate('');
            setNewTripPrice('');
            setNewTripCapacity('');
            setSelectedBoatId('');
            loadDashboardData(); // Refresh data
        } catch (err) {
            console.error("Failed to add trip:", err);
        }
    };

    if (loading) {
        return <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white">Loading Dashboard...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white font-sans">
            <header className="bg-gray-800 shadow-md sticky top-0 z-10">
                <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
                    <h1 className="text-xl font-bold text-cyan-400">Captain's Dashboard</h1>
                    <div className="flex items-center space-x-4">
                        <span className="hidden sm:block">Welcome, {user.FullName}!</span>
                        <button onClick={handleLogout} className="px-4 py-2 bg-cyan-600 hover:bg-red-700 rounded-md text-sm font-medium transition duration-300">
                            Logout
                        </button>
                    </div>
                </nav>
            </header>
        
            <main className="container mx-auto px-6 py-8">
                {error && <p className="text-center text-red-400 font-semibold mb-6">{error}</p>}

                {/* Boats Section */}
                <section className="mb-12">
                    <div className="flex justify-between items-center mb-6">
                     {/*   <h2 className="text-3xl font-bold">My Boats</h2>
                        
                            <button onClick={() => setIsBoatModalOpen(true)} className="px-5 py-2 bg-green-600 hover:bg-green-700 rounded-md font-semibold transition duration-300">
                            + Add Boat
                             </button>
                        */}
                 </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {myBoats.length > 0 ? myBoats.map(boat => {
                    // Try to load the image dynamically
                    const boatImage = `/boats/${boat.name}.JPG`;
                    

    return (
      <div key={boat.id} className="bg-gray-800 rounded-lg shadow-lg p-6">
        <img src={boatImage} alt={`Image of the boat ${boat.name}`} />
        <h3 className="text-xl font-semibold text-cyan-400">{boat.name}</h3>
        <p className="text-gray-400">Capacity: {boat.capacity} people</p>
      </div>
    );
  }) : <p className="col-span-full text-center text-gray-400">You haven't added any boats yet.</p>}
</div>
                </section>

                {/* Trips Section */}
                <section>
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-3xl font-bold">My Trips</h2>
                        <button onClick={() => setIsTripModalOpen(true)} className="px-5 py-2 bg-cyan-600 hover:bg-blue-700 rounded-md font-semibold transition duration-300">
                            + Add Trip
                        </button>
                    </div>
                    <div className="space-y-8">
                        {myTrips.length > 0 ? myTrips.map(trip => (
                            <div key={trip.id} className="bg-gray-800 rounded-lg shadow-lg p-6">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <h3 className="text-xl font-semibold text-cyan-400">{trip.location}</h3>
                                        <p className="text-gray-400">{new Date(trip.date).toLocaleDateString()}</p>
                                        <p className={`font-bold ${trip.status === 'Active' ? 'text-green-500' : 'text-red-500'}`}>{trip.status}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-400"><span className="font-semibold text-gray-300">Boat:</span> {trip.boat?.name || 'N/A'}</p>
                                        <p className="text-gray-400"><span className="font-semibold text-gray-300">Price:</span> ${trip.price}</p>
                                        <p className="text-gray-400"><span className="font-semibold text-gray-300">Capacity:</span> {trip.capacity}</p>
                                    </div>
                                    {/* Reservations Display */}
                                    <div>
                                    <h4 className="font-semibold text-gray-300 border-b border-gray-700 pb-1 mb-2">Reservations</h4>
                                    {trip.reservations && trip.reservations.length > 0 ? (
                                        <ul className="space-y-1 text-sm">
                                            {trip.reservations.map(res => (
                                            <li key={res.id} className="text-gray-400 flex justify-between items-center">
                                            <span>
                                            <span className="text-white">
                                                {res.guest?.fullName || res.guestName || "Unknown Guest"}
                                            </span>{" "}
                                            - {res.numberOfSeats} seat(s)
                                            {res.guest?.phone || res.guestPhone ? (
                                                <span className="text-gray-300"> | 📞 {res.guest?.phone || res.guestPhone}</span>
                                            ) : null}
                                            {res.guest?.email || res.guestEmail ? (
                                                <span className="text-gray-300"> | 📧 {res.guest?.email || res.guestEmail}</span>
                                            ) : null}
                                            </span>
                                                <button
                                                onClick={async () => {
                                                    if (window.confirm("Are you sure you want to cancel this reservation?")) {
                                                    try {
                                                        await captainCancelReservation(res.id);
                                                        alert("Reservation canceled successfully.");
                                                        loadDashboardData(); // refresh trips
                                                    } catch (err) {
                                                        console.error(err);
                                                        alert(err.message);
                                                    }
                                                    }
                                                }}
                                                className="ml-2 px-1 py-0.5 text-xs bg-cyan-600 hover:bg-red-700 rounded-md"
                                                >
                                                Cancel Reservation
                                                </button>
                                            </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="text-sm text-gray-500">No reservations yet.</p>
                                    )}
                                    </div>
                                </div>
                                <div className="flex flex-col space-y-2 mt-4">
<div className="flex flex-col space-y-2 mt-4">
  <button
    onClick={async () => {
      if (!window.confirm("Are you sure you want to cancel this trip?")) return;

      // ✅ Ask captain for cancellation reason
      const reason = prompt("Please provide a reason for cancelling this trip:");
      if (!reason || reason.trim() === "") {
        alert("Cancellation reason is required.");
        return;
      }

      try {
        // ✅ Pass { reason } to API
        await cancelTrip(trip.id, { reason });
        alert("Trip cancelled successfully!");
        loadDashboardData(); // Refresh trips
      } catch (err) {
        alert(err.message);
      }
    }}
    className="px-3 py-1 bg-cyan-600 hover:bg-red-700 rounded-md font-semibold text-white text-sm transition duration-300"
    disabled={trip.status === "Cancelled"}
  >
    {trip.status === "Cancelled" ? "Cancelled" : "Cancel Trip"}
  </button>
</div>
</div>
                            </div>
                        )) : <p className="text-center text-gray-400">You haven't added any trips yet.</p>}
                    </div>
                </section>
            </main>

            {/* Add Boat Modal */}
            <Modal isOpen={isBoatModalOpen} onClose={() => setIsBoatModalOpen(false)} title="Add a New Boat">
                <form onSubmit={handleAddBoat} className="space-y-4">
                    <div>
                        <label htmlFor="boatName" className="block text-sm font-medium text-gray-300">Boat Name</label>
                        <input id="boatName" type="text" value={newBoatName} onChange={e => setNewBoatName(e.target.value)} required className="w-full px-3 py-2 mt-1 text-white bg-gray-700 border border-gray-600 rounded-md" />
                    </div>
                    <div>
                        <label htmlFor="boatCapacity" className="block text-sm font-medium text-gray-300">Capacity</label>
                        <input id="boatCapacity" type="number" min="1" value={newBoatCapacity} onChange={e => setNewBoatCapacity(e.target.value)} required className="w-full px-3 py-2 mt-1 text-white bg-gray-700 border border-gray-600 rounded-md" />
                    </div>
                    <div className="flex justify-end pt-4">
                        <button type="submit" className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-md font-semibold">Add Boat</button>
                    </div>
                </form>
            </Modal>

            {/* Add Trip Modal */}
            <Modal isOpen={isTripModalOpen} onClose={() => setIsTripModalOpen(false)} title="Add a New Trip">
                 <form onSubmit={handleAddTrip} className="space-y-4">
                    <div>
                        <label htmlFor="tripLocation" className="block text-sm font-medium text-gray-300">Location</label>
                        <select 
                            id="tripLocation" 
                            value={newTripLocation} 
                            onChange={e => setNewTripLocation(e.target.value)} 
                            required 
                            className="w-full px-3 py-2 mt-1 text-white bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="" disabled>Select a location</option>
                            <option value="Riviera">Riviera</option>
                            <option value="Jounieh">Jounieh</option>
                            
                        </select>
                    </div>
                     <div>
                        <label htmlFor="tripDate" className="block text-sm font-medium text-gray-300">Date</label>
                        <input id="tripDate" type="datetime-local" value={newTripDate} onChange={e => setNewTripDate(e.target.value)} required className="w-full px-3 py-2 mt-1 text-white bg-gray-700 border border-gray-600 rounded-md" />
                    </div>
                     <div>
                        <label htmlFor="tripPrice" className="block text-sm font-medium text-gray-300">Price ($)</label>
                        <input id="tripPrice" type="number" min="0" step="0.01" value={newTripPrice} onChange={e => setNewTripPrice(e.target.value)} required className="w-full px-3 py-2 mt-1 text-white bg-gray-700 border border-gray-600 rounded-md" />
                    </div>
                     <div>
                        <label htmlFor="tripCapacity" className="block text-sm font-medium text-gray-300">Capacity</label>
                        <input id="tripCapacity" type="number" min="1" value={newTripCapacity} onChange={e => setNewTripCapacity(e.target.value)} required className="w-full px-3 py-2 mt-1 text-white bg-gray-700 border border-gray-600 rounded-md" />
                    </div>
                     <div>
                        <label htmlFor="tripBoat" className="block text-sm font-medium text-gray-300">Assign Boat</label>
                        <select id="tripBoat" value={selectedBoatId} onChange={e => setSelectedBoatId(e.target.value)} required className="w-full px-3 py-2 mt-1 text-white bg-gray-700 border border-gray-600 rounded-md">
                            <option value="">No specific boat</option>
                            {myBoats.map(boat => <option key={boat.id} value={boat.id}>{boat.name}</option>)}
                        </select>
                    </div>
                    <div className="flex justify-end pt-4">
                        <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-md font-semibold">Add Trip</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}

export default CaptainDashboard;

