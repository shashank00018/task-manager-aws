import { useState } from "react";
import { signIn, signUp, confirmSignUp } from "aws-amplify/auth";

export default function Login({ onLogin }) {
  const [mode, setMode] = useState("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [confirmationCode, setConfirmationCode] = useState("");
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const result = await signIn({
        username: email,
        password,
      });

      if (result.isSignedIn) {
        onLogin();
      }
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignup(e) {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await signUp({
        username: email,
        password,
        options: {
          userAttributes: {
            email,
          },
        },
      });

      if (
        result.nextStep.signUpStep ===
        "CONFIRM_SIGN_UP"
      ) {
        setNeedsConfirmation(true);
      }
    } catch (err) {
      setError(err.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmation(e) {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      await confirmSignUp({
        username: email,
        confirmationCode,
      });

      alert("Account confirmed successfully! Please login.");

      setNeedsConfirmation(false);
      setMode("login");
      setPassword("");
      setConfirmPassword("");
      setConfirmationCode("");
    } catch (err) {
      setError(err.message || "Confirmation failed");
    } finally {
      setLoading(false);
    }
  }

  if (needsConfirmation) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h1>Confirm Account</h1>

          <p>
            Enter the verification code sent to your email.
          </p>

          <form onSubmit={handleConfirmation}>
            <input
              type="text"
              placeholder="Verification Code"
              value={confirmationCode}
              onChange={(e) =>
                setConfirmationCode(e.target.value)
              }
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Confirming..." : "Confirm Account"}
            </button>
          </form>

          {error && (
            <p className="auth-error">{error}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">

        <h1>
          {mode === "login"
            ? "Welcome Back"
            : "Create Account"}
        </h1>

        <p>
          {mode === "login"
            ? "Login to manage your tasks"
            : "Sign up to start managing your tasks"}
        </p>

        <form
          onSubmit={
            mode === "login"
              ? handleLogin
              : handleSignup
          }
        >
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            required
          />

          {mode === "signup" && (
            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
              required
            />
          )}

          <button type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Login"
              : "Create Account"}
          </button>
        </form>

        {error && (
          <p className="auth-error">{error}</p>
        )}

        <button
          className="switch-auth"
          onClick={() => {
            setMode(
              mode === "login"
                ? "signup"
                : "login"
            );
            setError("");
          }}
        >
          {mode === "login"
            ? "Don't have an account? Sign Up"
            : "Already have an account? Login"}
        </button>

      </div>
    </div>
  );
}