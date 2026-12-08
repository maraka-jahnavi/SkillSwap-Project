
import { useState } from "react";
import "./Login.css";

function Login({ onBack, onRegister, onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function handleLogin(e) {
    e.preventDefault();

    if (!email || !password) {
      setMessage("Please enter your email and password.");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        // SAVE JWT TOKEN
        localStorage.setItem("token", data.token);

        setMessage("Login successful! Welcome " + data.user.name);

        setTimeout(() => {
          onLoginSuccess(data.user);
        }, 1000);
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      setMessage("Unable to connect to server. Please try again.");
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <button className="back-home" onClick={onBack}>
          ← Back to Home
        </button>

        <div className="login-logo">
          <span>S</span> SkillSwap
        </div>

        <div className="login-heading">
          <h1>Welcome Back!</h1>
          <p>Login to continue your learning journey.</p>
        </div>

        <form onSubmit={handleLogin}>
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
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit" className="login-submit">
            Login to Account →
          </button>

          {message && <p className="login-message">{message}</p>}
        </form>

        <p className="register-link">
          Don't have an account?{" "}
          <button onClick={onRegister}>Sign Up</button>
        </p>

        <div className="login-footer">
          Learn together. Grow together. 💜
        </div>
      </div>
    </div>
  );
}

export default Login;
