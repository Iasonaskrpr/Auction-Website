"use client";

import { useState } from "react";
import CountrySelect from "../components/CountrySelect";
import { useRouter } from "next/navigation";
const API_URL = "https://localhost:3333/api/auth";

export default function Page() {
    const [mode, setMode] = useState<"signin" | "signup">("signin");
    const [errorMessage, setErrorMessage] = useState<string>("");
    const router = useRouter();

    const theme = {
        text: "text-[#f0f0e4]",
        capitalText: "text-[#333030]",
        primary: "bg-[#88985b]",
        primaryText: "text-white",
        hoverPrimary: "hover:bg-[#667f59]",
        secondary: "bg-[#88985b]",
        secondaryText: "text-white",
        hoverSecondary: "hover:bg-[#667f59]",
        panelBg: "bg-[#f0f0e4]",
        background: "bg-[#d8ceae]",
        toggleInactive: "bg-[#f0f0e4] text-[#3B1F0B] border border-[#b3b37e]",
        toggleActive: "bg-[#667f59] text-white border-2 border-[#4d5966]",
        guestText: "text-[#667f59] hover:text-[#4d5966] underline",
        input: "border border-[#88985b] p-3 rounded-lg focus:outline-none focus:ring-0 focus:border-[#4d5966] focus:border-2 text-[#3B1F0B]",
        buttonCursor: "cursor-pointer",
    };

    const handleGuest = () => {
        router.push("/home/buyerView");
    };

    const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMessage("");

        const form = new FormData(e.currentTarget);
        const payload = {
            identifier: form.get("username"),
            password: form.get("password"),
        };

        try {
            const res = await fetch(`${API_URL}/local/signin`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(payload),
            });

            const data = await res.json().catch(() => null);

            if (!res.ok) {
                const message = Array.isArray(data?.message)
                    ? data.message[0]
                    : data?.message || "Unknown error";
                setErrorMessage(message);
                return;
            }

            router.push("/home");
        } catch (error) {
            setErrorMessage("Failed to sign in: " + error);
        }
    };

    const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMessage("");

        const form = new FormData(e.currentTarget);
        const payload = {
            username: form.get("username"),
            password: form.get("password"),
            firstName: form.get("firstName"),
            middleName: form.get("middleName") || null,
            lastName: form.get("lastName"),
            email: form.get("email"),
            phone: form.get("phone"),
            country: form.get("country"),
            afm: form.get("taxId"),
            address: form.get("address"),
            postcode: form.get("postalCode"),
        };

        try {
            const res = await fetch(`${API_URL}/local/signup`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(payload),
            });

            const data = await res.json().catch(() => null);

            if (!res.ok) {
                const message = Array.isArray(data?.message)
                    ? data.message[0]
                    : data?.message || "Unknown error";
                setErrorMessage(message);
                return;
            }

            router.push("/home");
        } catch (error) {
            setErrorMessage("Failed to sign up: " + error);
        }
    };

    return (
        <div className="flex flex-col lg:flex-row h-screen w-screen">
            {/* Left panel (full screen on mobile) */}
            <div
                className={`${theme.panelBg} w-full lg:w-1/3 flex flex-col justify-center items-center p-6 sm:p-8 lg:p-10 shadow-lg h-full`}
            >
                <h1
                    className={`text-3xl sm:text-4xl font-extrabold mb-6 sm:mb-8 ${theme.capitalText} text-center`}
                >
                    {mode === "signin" ? "Welcome Back" : "Create an Account"}
                </h1>

                {/* Toggle buttons */}
                <div className="flex gap-4 mb-6 sm:mb-8">
                    <button
                        onClick={() => {
                            setMode("signin");
                            setErrorMessage("");
                        }}
                        className={`px-4 sm:px-5 py-2 rounded-full transition ${
                            mode === "signin"
                                ? theme.toggleActive
                                : theme.toggleInactive
                        } ${theme.buttonCursor}`}
                    >
                        Sign In
                    </button>
                    <button
                        onClick={() => {
                            setMode("signup");
                            setErrorMessage("");
                        }}
                        className={`px-4 sm:px-5 py-2 rounded-full transition ${
                            mode === "signup"
                                ? theme.toggleActive
                                : theme.toggleInactive
                        } ${theme.buttonCursor}`}
                    >
                        Sign Up
                    </button>
                </div>

                {/* Forms */}
                {mode === "signin" ? (
                    <div className="w-full max-w-sm sm:max-w-md">
                        <form
                            className="flex flex-col gap-4"
                            onSubmit={handleSignIn}
                        >
                            <input
                                type="text"
                                placeholder="Username"
                                name="username"
                                className={theme.input}
                            />
                            <input
                                type="password"
                                placeholder="Password"
                                name="password"
                                className={theme.input}
                            />
                            <button
                                type="submit"
                                className={`${theme.primary} ${theme.primaryText} py-3 rounded-lg ${theme.hoverPrimary} transition font-semibold ${theme.buttonCursor}`}
                            >
                                Sign In
                            </button>
                        </form>

                        <a
                            href="/forgot-password"
                            className={`mt-4 ${theme.guestText} block text-center`}
                        >
                            Forgot Password?
                        </a>

                        {errorMessage && (
                            <p className="text-red-600 mt-2 text-sm sm:text-base">
                                {errorMessage}
                            </p>
                        )}
                    </div>
                ) : (
                    <form
                        className="w-full max-w-sm sm:max-w-md flex flex-col"
                        onSubmit={handleSignUp}
                    >
                        <div className="flex-1 overflow-y-auto flex flex-col gap-4 mb-4 max-h-[60vh]">
                            <input
                                type="text"
                                placeholder="Username"
                                name="username"
                                className={theme.input}
                            />
                            <input
                                type="password"
                                name="password"
                                placeholder="Password"
                                className={theme.input}
                            />
                            <input
                                type="password"
                                placeholder="Confirm Password"
                                className={theme.input}
                            />
                            <input
                                type="text"
                                name="firstName"
                                placeholder="First Name"
                                className={theme.input}
                            />
                            <input
                                type="text"
                                name="middleName"
                                placeholder="Middle Name (Optional)"
                                className={theme.input}
                            />
                            <input
                                type="text"
                                name="lastName"
                                placeholder="Last Name"
                                className={theme.input}
                            />
                            <input
                                type="email"
                                name="email"
                                placeholder="Email"
                                className={theme.input}
                            />
                            <input
                                type="text"
                                name="phone"
                                placeholder="Phone Number"
                                className={theme.input}
                            />
                            <CountrySelect
                                name="country"
                                className={theme.input}
                            />
                            <input
                                type="text"
                                name="address"
                                placeholder="Address"
                                className={theme.input}
                            />
                            <input
                                type="text"
                                name="taxId"
                                placeholder="Tax ID (ΑΦΜ)"
                                className={theme.input}
                            />
                            <input
                                type="text"
                                name="postalCode"
                                placeholder="Postal Code"
                                className={theme.input}
                            />
                        </div>
                        <button
                            type="submit"
                            className={`${theme.secondary} ${theme.secondaryText} py-3 rounded-lg ${theme.hoverSecondary} transition font-semibold ${theme.buttonCursor} w-full`}
                        >
                            Sign Up
                        </button>
                        {errorMessage && (
                            <p className="text-red-600 mt-2 text-sm sm:text-base">
                                {errorMessage}
                            </p>
                        )}
                    </form>
                )}
                {/* Button for guests */}
                <button
                    type="button"
                    onClick={handleGuest}
                    className={`mt-4 ${theme.guestText} block text-center bg-transparent border-none p-0 cursor-pointer`}
                    tabIndex={0}
                    aria-label="Continue as Guest"
                >
                    Continue as Guest
                </button>
            </div>

            {/* Right panel (only visible on large screens) */}
            <div className={`${theme.background} hidden lg:block w-2/3`} />
        </div>
    );
}
