import React, { useState } from 'react';
import AuthForm from '../components/AuthForm.jsx';
import { login, registerGuest } from '../services/authService.js';

function AuthPage({ onAuthSuccess }) {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (formData) => {
    setIsLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      if (isLoginMode) {
        await login(formData.email, formData.password);
        setSuccessMessage('Login successful! Redirecting...');
        onAuthSuccess();   // ✅ FIX
      } else {
        await registerGuest(formData.fullName, formData.email, formData.password);
        setSuccessMessage('Registration successful! Please log in.');
        setIsLoginMode(true);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gray-900 flex items-center justify-center min-h-screen font-sans">
      <AuthForm
        isLoginMode={isLoginMode}
        setIsLoginMode={setIsLoginMode}
        onSubmit={handleSubmit}
        isLoading={isLoading}
        error={error}
        successMessage={successMessage}
      />
    </div>
  );
}

export default AuthPage;
