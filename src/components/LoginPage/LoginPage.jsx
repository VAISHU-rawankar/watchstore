import React, { useState } from "react";
import { User, Lock, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

import { loginPageStyles } from "../../assets/dummyStyles";
import axios from "axios";
import { API_BASE_URL } from "../../config";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic form validation
    if (!email || !password) {
      toast.error("Please fill in all fields.", {
        position: "top-right",
        autoClose: 5000,
        theme: "light",
      });
      return;
    }

    if (!rememberMe) {
      toast.error("You must agree to remember me.", {
        position: "top-right",
        autoClose: 5000,
        theme: "light",
      });
      return;
    }

    // === NEW: log all form data to the console ===
    console.log("Login form submitted:", { email });

    try {
      const { data } = await axios.post(`${API_BASE_URL}/auth/login`, {
        email,
        password
      });

      // Persist token & login flag
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("userInfo", JSON.stringify(data));
      localStorage.setItem("isLoggedIn", "true");

      try {
        window.dispatchEvent(
          new CustomEvent("authChanged", { detail: { loggedIn: true } })
        );
      } catch (err) {
        // ignore
      }

      toast.success("Login successful!", {
        position: "top-right",
        autoClose: 1200,
        theme: "light",
      });

      setTimeout(() => {
        navigate("/");
      }, 1250);

    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Login failed", {
        position: "top-right",
        autoClose: 3000,
        theme: "light",
      });
      return;
    }

    /*
    // Simulate a successful login: store auth info in localStorage so Navbar can detect it
    // ... removed mock code ...
    */

    // Show success toast
    toast.success("Login successful!", {
      position: "top-right",
      autoClose: 1200,
      theme: "light",
    });

    // Redirect to home after short delay so user sees the toast
    setTimeout(() => {
      navigate("/");
    }, 1250);
  };

  return (
    <div
      className={loginPageStyles.pageContainer}
      style={{ fontFamily: "'Playfair Display', serif" }}
    >
      <ToastContainer />

      {/* Main Content */}
      <div className={loginPageStyles.mainContent}>
        {/* Top-left back button */}
        <button
          onClick={() => navigate("/")}
          className={loginPageStyles.backButton}
          aria-label="Back to home"
        >
          <ArrowLeft className={`h-5 w-5 text-gray-800`} />
          <span className={loginPageStyles.backButtonText}>Back to Home</span>
        </button>

        {/* Main card with unique shape */}
        <div className={loginPageStyles.loginCard}>
          {/* Decorative corner elements */}
          <div className={loginPageStyles.decorativeTopLeft}></div>
          <div className={loginPageStyles.decorativeBottomRight}></div>

          <h2 className={loginPageStyles.cardTitle}>Welcome Back</h2>
          <p className={loginPageStyles.cardSubtitle}>
            Sign in to your account
          </p>

          <form onSubmit={handleSubmit}>
            <div className={loginPageStyles.formField}>
              <label htmlFor="email" className={loginPageStyles.formLabel}>
                Email
              </label>
              <div className={loginPageStyles.inputContainer}>
                <div className={loginPageStyles.inputIconContainer}>
                  <User className={loginPageStyles.inputIcon} />
                </div>
                <input
                  type="email"
                  id="email"
                  className={loginPageStyles.inputBase}
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className={loginPageStyles.formField}>
              <label htmlFor="password" className={loginPageStyles.formLabel}>
                Password
              </label>
              <div className={loginPageStyles.inputContainer}>
                <div className={loginPageStyles.inputIconContainer}>
                  <Lock className={loginPageStyles.inputIcon} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  className={loginPageStyles.passwordInputBase}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className={loginPageStyles.passwordToggle}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className={loginPageStyles.inputIcon} />
                  ) : (
                    <Eye className={loginPageStyles.inputIcon} />
                  )}
                </button>
              </div>
            </div>

            <div className={loginPageStyles.rememberMeContainer}>
              <div className={loginPageStyles.checkboxContainer}>
                <input
                  id="rememberMe"
                  type="checkbox"
                  className={loginPageStyles.checkbox}
                  checked={rememberMe}
                  onChange={() => setRememberMe(!rememberMe)}
                  required
                />
              </div>
              <div className={loginPageStyles.checkboxLabelContainer}>
                <label
                  htmlFor="rememberMe"
                  className={loginPageStyles.checkboxLabel}
                >
                  Remember me{" "}
                  <span className={loginPageStyles.requiredStar}>*</span>
                </label>
              </div>
            </div>

            <button type="submit" className={loginPageStyles.submitButton}>
              Login
            </button>
          </form>

          <div className={loginPageStyles.signupContainer}>
            <span className={loginPageStyles.signupText}>
              Don't have an account?{" "}
            </span>
            <a href="/signup" className={loginPageStyles.signupLink}>
              Sign Up
            </a>
          </div>
        </div>
      </div>

      {/* Add font import */}
      <style>
        {`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');`}
      </style>
    </div>
  );
};

export default LoginPage;
