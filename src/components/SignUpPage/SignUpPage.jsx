import React, { useState } from "react";
import { ArrowLeft, User, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { signUpStyles } from "../../assets/dummyStyles";
import axios from "axios";
import { API_BASE_URL } from "../../config";

export default function SignUpPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    // enforce all fields
    if (!name.trim() || !email.trim() || !password) {
      toast.error("Please fill in all fields.", {
        position: "top-right",
        autoClose: 4000,
        theme: "light",
      });
      return;
    }

    // simple email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address.", {
        position: "top-right",
        autoClose: 4000,
        theme: "light",
      });
      return;
    }

    // require remember me explicitly
    if (!rememberMe) {
      toast.error("Please tick 'Remember me' to continue.", {
        position: "top-right",
        autoClose: 4000,
        theme: "light",
      });
      return;
    }

    // === API CALL: Register User ===
    axios.post(`${API_BASE_URL}/auth/register`, {
      name,
      email,
      password
    })
      .then(() => {
        toast.success("Signup successful! Please login.", {
          position: "top-right",
          autoClose: 1200,
          theme: "light",
        });

        setTimeout(() => {
          navigate("/login");
        }, 1250);
      })
      .catch((err) => {
        console.error(err);
        toast.error(err.response?.data?.message || "Signup failed", {
          position: "top-right",
          autoClose: 4000,
          theme: "light",
        });
      });
  };

  return (
    <div
      className={signUpStyles.pageContainer}
      style={signUpStyles.pageFontStyle}
    >
      <ToastContainer />

      {/* Back button top-left */}
      <button
        aria-label="Back to home"
        onClick={() => navigate("/login")}
        className={signUpStyles.backButton}
      >
        <ArrowLeft className={signUpStyles.backIcon} />
        <span className={signUpStyles.backText}>Back to Login</span>
      </button>

      <div className={signUpStyles.formContainer}>
        <div className={signUpStyles.card}>
          {/* Decorative top-right circle */}
          <div className={signUpStyles.decorativeCircle}></div>

          <h1
            className={signUpStyles.title}
            style={signUpStyles.titleFontStyle}
          >
            Create account
          </h1>
          <p className={signUpStyles.subtitle}>
            Simple signup to get you started — light & clean.
          </p>

          <form onSubmit={handleSubmit} className={signUpStyles.form}>
            <label className={signUpStyles.label}>Full name</label>
            <div className={signUpStyles.inputContainer}>
              <div className={signUpStyles.inputIconContainer}>
                <User className={signUpStyles.inputIcon} />
              </div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                required
                className={signUpStyles.inputField}
              />
            </div>

            <label className={signUpStyles.label}>Email</label>
            <div className={signUpStyles.inputContainer}>
              <div className={signUpStyles.inputIconContainer}>
                <Mail className={signUpStyles.inputIcon} />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className={signUpStyles.inputField}
              />
            </div>

            <div>
              <label className={signUpStyles.label}>Password</label>
              <div className={signUpStyles.inputContainer}>
                <div className={signUpStyles.inputIconContainer}>
                  <Lock className={signUpStyles.inputIcon} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  required
                  className={signUpStyles.passwordInputField}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={signUpStyles.passwordToggleButton}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className={signUpStyles.passwordToggleIcon} />
                  ) : (
                    <Eye className={signUpStyles.passwordToggleIcon} />
                  )}
                </button>
              </div>
            </div>

            <div className={signUpStyles.checkboxContainer}>
              <label className={signUpStyles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={() => setRememberMe(!rememberMe)}
                  required
                  className={signUpStyles.checkboxInput}
                />
                <span className={signUpStyles.checkboxText}>Remember me</span>
              </label>
            </div>

            <button type="submit" className={signUpStyles.submitButton}>
              Sign up
            </button>
          </form>

          <div className={signUpStyles.bottomContainer}>
            <span className={signUpStyles.bottomText}>
              Already have an account?{" "}
            </span>
            <a href="/login" className={signUpStyles.loginLink}>
              Login
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
