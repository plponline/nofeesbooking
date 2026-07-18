"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"admin" | "otp">("admin");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAdminLogin() {
    setLoading(true);
    setError("");
    const res = await signIn("admin-password", { phone, password, redirect: false });
    setLoading(false);
    if (res?.error) {
      setError("Invalid phone or password");
      return;
    }
    router.push("/admin");
  }

  async function handleSendOtp() {
    setLoading(true);
    await fetch("/api/auth/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });
    setLoading(false);
    setOtpSent(true);
  }

  async function handleVerifyOtp() {
    setLoading(true);
    setError("");
    const verifyRes = await fetch("/api/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, otp }),
    });
    if (!verifyRes.ok) {
      setLoading(false);
      setError("Invalid OTP");
      return;
    }

    const res = await signIn("phone-otp", { phone, otpVerified: "true", redirect: false });
    setLoading(false);
    if (res?.error) {
      setError("No account found for this phone number");
      return;
    }
    router.push("/account/dashboard");
  }

  return (
    <div className="max-w-sm mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Log In</h1>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setMode("admin")}
          className={`px-3 py-1.5 rounded-full text-sm ${mode === "admin" ? "bg-blue-600 text-white" : "bg-gray-100"}`}
        >
          Admin
        </button>
        <button
          onClick={() => setMode("otp")}
          className={`px-3 py-1.5 rounded-full text-sm ${mode === "otp" ? "bg-blue-600 text-white" : "bg-gray-100"}`}
        >
          Vendor / Customer
        </button>
      </div>

      <input
        placeholder="Phone number"
        className="w-full border rounded-md px-3 py-2 text-sm mb-3"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />

      {mode === "admin" ? (
        <>
          <input
            type="password"
            placeholder="Password"
            className="w-full border rounded-md px-3 py-2 text-sm mb-4"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
          <button
            onClick={handleAdminLogin}
            disabled={!phone || !password || loading}
            className="w-full bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Log In"}
          </button>
        </>
      ) : !otpSent ? (
        <button
          onClick={handleSendOtp}
          disabled={!phone || loading}
          className="w-full bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
        >
          {loading ? "Sending..." : "Send OTP"}
        </button>
      ) : (
        <>
          <input
            placeholder="Enter OTP"
            className="w-full border rounded-md px-3 py-2 text-sm mb-4"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
          />
          {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
          <button
            onClick={handleVerifyOtp}
            disabled={!otp || loading}
            className="w-full bg-blue-600 text-white px-4 py-2 rounded-md text-sm disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Verify & Log In"}
          </button>
        </>
      )}
    </div>
  );
}
