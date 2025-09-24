import React, { useState, useEffect } from 'react';

/**
 * A reusable "presentational" component for the login/register form.
 * It manages its own internal form state and calls the onSubmit prop when submitted.
 */
export default function AuthForm({
    isLoginMode,
    setIsLoginMode,
    onSubmit,
    isLoading,
    error,
    successMessage,
    setError,
    setSuccessMessage
}) {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Clear local form fields when the mode (login/register) changes
    useEffect(() => {
        setFullName('');
        setEmail('');
        setPassword('');
    }, [isLoginMode]);

    const handleFormSubmit = (event) => {
        event.preventDefault();
        const formData = isLoginMode ? { email, password } : { fullName, email, password };
        onSubmit(formData);
    };

    const toggleMode = () => {
        setIsLoginMode(!isLoginMode);
        // Clear error/success messages when toggling
        setError('');
        setSuccessMessage('');
    };

    return (
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8 m-4">
            <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">
                {isLoginMode ? 'Welcome Back!' : 'Create Account'}
            </h1>
            <p className="text-center text-gray-500 mb-8">
                {isLoginMode ? 'Log in to book your next adventure.' : 'Sign up to get started.'}
            </p>

            <form onSubmit={handleFormSubmit}>
                {/* Full Name input - only shown in Register mode */}
                {!isLoginMode && (
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="fullName">
                            Full Name
                        </label>
                        <input
                            id="fullName"
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200"
                            placeholder="e.g., Billy Budd"
                            required
                        />
                    </div>
                )}
                
                {/* Email input */}
                <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
                        Email Address
                    </label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200"
                        placeholder="you@example.com"
                        required
                    />
                </div>
                
                {/* Password input */}
                <div className="mb-6">
                    <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
                        Password
                    </label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200"
                        placeholder="••••••••"
                        required
                        minLength="6"
                    />
                </div>

                {/* Error and Success Messages */}
                {error && <p className="text-red-500 text-xs text-center mb-4">{error}</p>}
                {successMessage && <p className="text-green-500 text-xs text-center mb-4">{successMessage}</p>}

                {/* Submit Button */}
                <div className="mb-6">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full text-white font-bold py-3 px-4 rounded-lg transition duration-300 ${
                            isLoading 
                            ? 'bg-blue-300 cursor-not-allowed' 
                            : 'bg-blue-500 hover:bg-blue-600'
                        }`}
                    >
                        {isLoading ? 'Processing...' : (isLoginMode ? 'Log In' : 'Create Account')}
                    </button>
                </div>
            </form>

            {/* Toggle between modes */}
            <p className="text-center text-sm text-gray-600">
                {isLoginMode ? "Don't have an account?" : 'Already have an account?'}
                <button onClick={toggleMode} className="font-bold text-blue-500 hover:text-blue-700 ml-1 focus:outline-none">
                    {isLoginMode ? 'Sign Up' : 'Log In'}
                </button>
            </p>
        </div>
    );
}
