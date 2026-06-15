import React from 'react';
import Login from './Login';

// Register route reuses the combined auth page, starting on the Sign Up panel
function Register() {
  return <Login startOnRegister={true} />;
}

export default Register;
