import { useState } from "react";
import axios from "axios";

export default function OTPVerify() {
  // Get email and source from URL
  const urlParams = new URLSearchParams(window.location.search);
  const emailFromURL = urlParams.get("email");
  const source = urlParams.get("source"); // "registration" or "forgot-password"
  const devOtpFromURL = urlParams.get("devOtp") || "";
  const [step, setStep] = useState(emailFromURL ? 2 : 1);
  const [email, setEmail] = useState(emailFromURL || "");
  const [otp, setOtp] = useState("");
  const [devOtp, setDevOtp] = useState(devOtpFromURL);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Send OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:5000/api/auth/send-otp", {
        email,
      });
      setSuccess(res.data.message);
      if (res.data.otp) {
        setDevOtp(res.data.otp);
      }
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/verify-otp",
        { email, otp },
      );
      setSuccess(res.data.message);

      // Clear pending email
      localStorage.removeItem("pendingEmail");

      // Navigate based on source
      if (source === "registration") {
        // For new registrations, go to login
        setTimeout(() => {
          window.location.href = "/login";
        }, 1500);
      } else {
        // For forgot password flow, go to reset password
        setTimeout(() => {
          window.location.href = `/reset-password?email=${encodeURIComponent(email)}`;
        }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOTP = async () => {
    setError("");
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/resend-otp",
        { email },
      );
      setSuccess(res.data.message);
      if (res.data.otp) {
        setDevOtp(res.data.otp);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center px-4">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-blue-700 text-center mb-1">
          Secwa Placement Management Platform
        </h1>
        <p className="text-center text-gray-500 mb-6">
          {source === "registration"
            ? step === 1
              ? "Enter your email to receive OTP"
              : "Verify your email to complete registration"
            : step === 1
              ? "Enter your email to receive OTP"
              : "Enter OTP sent to your email"}
        </p>

        {error && (
          <div className="bg-red-100 text-red-600 p-3 rounded-lg mb-4 text-sm">
            ❌ {error}
          </div>
        )}

        {devOtp && (
          <div className="bg-yellow-50 border border-yellow-300 text-yellow-800 p-4 rounded-xl mb-4 text-xs font-semibold">
            <span className="font-bold text-yellow-900 block mb-1">⚠️ DEV MODE FALLBACK:</span>
            Email delivery not possible. Use this OTP to verify:
            <span className="block text-center text-lg font-black tracking-[0.25em] text-yellow-950 bg-white/70 py-1 px-3 rounded border border-yellow-300 mt-2 select-all">
              {devOtp}
            </span>
          </div>
        )}

        {success && (
          <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-4 text-sm">
            ✅ {success}
          </div>
        )}

        {/* Step 1 - Enter Email */}
        {step === 1 && (
          <form onSubmit={handleSendOTP} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition duration-200"
            >
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>
        )}

        {/* Step 2 - Enter OTP */}
        {step === 2 && (
          <form onSubmit={handleVerifyOTP} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Enter OTP
              </label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 6-digit OTP"
                maxLength={6}
                required
                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-center text-2xl tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <p className="text-xs text-gray-500 mt-1">
                OTP sent to: <strong>{email}</strong>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg transition duration-200"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>

            <button
              type="button"
              onClick={handleResendOTP}
              disabled={loading}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-2 rounded-lg transition duration-200"
            >
              Resend OTP
            </button>

            <button
              type="button"
              onClick={() => {
                setStep(1);
                setSuccess("");
                setError("");
              }}
              className="w-full text-blue-600 text-sm hover:underline"
            >
              Change Email
            </button>
          </form>
        )}

        <p className="text-center text-sm text-gray-500 mt-4">
          Back to{" "}
          <a
            href="/login"
            className="text-blue-600 hover:underline font-medium"
          >
            Login
          </a>
        </p>
      </div>
    </div>
  );
}
