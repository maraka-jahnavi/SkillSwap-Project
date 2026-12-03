
import { useState } from "react";
import "./Register.css";

function Register({ onBack, onLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");

  
async function handleRegister(e) {
  e.preventDefault();

  if (!name || !email || !password || !confirmPassword) {
    setMessage("Please fill in all fields.");
    return;
  }

  if (password.length < 6) {
    setMessage("Password must contain at least 6 characters.");
    return;
  }

  if (password !== confirmPassword) {
    setMessage("Passwords do not match.");
    return;
  }

  try {
    setMessage("Registering...");

    const response = await fetch("http://localhost:5000/api/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name,
        email,
        password
      })
    });

    const data = await response.json();

    if (!response.ok) {
      setMessage(data.message || "Registration failed.");
      return;
    }

    setMessage("Registration successful! You can now login.");

    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");

  } catch (error) {
    setMessage("Cannot connect to server. Please try again.");
    console.error(error);
  }
}


  return (
    <div className="register-page">
      <div className="register-card">
        <button className="register-back" onClick={onBack}>
          ← Back to Home
        </button>

        <div className="register-logo">
          <span>S</span> SkillSwap
        </div>

        <h1>Create Your Account</h1>
        <p className="register-subtitle">
          Join our community and start exchanging skills.
        </p>

        <form onSubmit={handleRegister}>
          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <label>Confirm Password</label>
          <input
            type="password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <button type="submit" className="register-submit">
            Create Account →
          </button>

          {message && <p className="register-message">{message}</p>}
        </form>

        <p className="register-login">
          Already have an account?{" "}
          <button onClick={onLogin}>Login</button>
        </p>

        <div className="register-footer">
          Learn together. Grow together. 💜
        </div>
      </div>
    </div>
  );
}

export default Register;
