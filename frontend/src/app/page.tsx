"use client";

import { useState } from "react";

/* 
  Color Palette:
  #333030
  #423d4d
  #4d5966
  #667f59
  #88985b
  #b3b37e
  #d8ceae
  #f0f0e4


*/

export default function Page() {
    const [mode, setMode] = useState<"signin" | "signup">("signin");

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

    return (
        <div className="flex h-screen w-screen">
            {/* Left Panel */}
            <div
                className={`${theme.panelBg} w-1/3 flex flex-col justify-center items-center p-10 shadow-lg`}
            >
                <h1
                    className={`text-4xl font-extrabold mb-8 ${theme.capitalText} text-center`}
                >
                    {mode === "signin" ? "Welcome Back" : "Create an Account"}
                </h1>

                {/* Toggle Buttons */}
                <div className="flex gap-4 mb-8">
                    <button
                        onClick={() => setMode("signin")}
                        className={`px-5 py-2 rounded-full transition ${
                            mode === "signin"
                                ? theme.toggleActive
                                : theme.toggleInactive
                        } ${theme.buttonCursor}`}
                    >
                        Sign In
                    </button>
                    <button
                        onClick={() => setMode("signup")}
                        className={`px-5 py-2 rounded-full transition ${
                            mode === "signup"
                                ? theme.toggleActive
                                : theme.toggleInactive
                        } ${theme.buttonCursor}`}
                    >
                        Sign Up
                    </button>
                </div>

                {/* Form */}
                {mode === "signin" ? (
                    <div className="w-full max-w-md">
                        <form className="flex flex-col gap-4">
                            <input
                                type="text"
                                placeholder="Username"
                                className={theme.input}
                            />
                            <input
                                type="password"
                                placeholder="Password"
                                className={theme.input}
                            />
                            <button
                                type="submit"
                                className={`${theme.primary} ${theme.primaryText} py-3 rounded-lg ${theme.hoverPrimary} transition font-semibold ${theme.buttonCursor}`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    window.location.href = "/home";
                                }}
                            >
                                Sign In
                            </button>
                        </form>

                        <div className="flex flex-row justify-between">
                            <button
                                className={`mt-6 ${theme.guestText} font-medium ${theme.buttonCursor}`}
                                onClick={() => (window.location.href = "/forgot-password")}
                            >
                                Forgot Password?
                            </button>
                            <button
                                className={`mt-6 ${theme.guestText} font-medium ${theme.buttonCursor}`}
                                onClick={() => (window.location.href = "/buyerView")}
                            >
                                Continue as guest
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="w-full max-w-md flex flex-col">
                        <div className="flex-1 overflow-y-auto flex flex-col gap-4 mb-4 max-h-[60vh]">
                            <input
                                type="text"
                                placeholder="Username"
                                className={theme.input}
                            />
                            <input
                                type="password"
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
                                placeholder="First Name"
                                className={theme.input}
                            />
                            <input
                                type="text"
                                placeholder="Last Name"
                                className={theme.input}
                            />
                            <input
                                type="email"
                                placeholder="Email"
                                className={theme.input}
                            />
                            <input
                                type="text"
                                placeholder="Phone Number"
                                className={theme.input}
                            />
                            <input
                                type="text"
                                placeholder="Country"
                                className={theme.input}
                            />
                            <input
                                type="text"
                                placeholder="City"
                                className={theme.input}
                            />
                            <input
                                type="text"
                                placeholder="Tax ID (ΑΦΜ)"
                                className={theme.input}
                            />
                        </div>
                        <button
                            type="submit"
                            className={`${theme.secondary} ${theme.secondaryText} py-3 rounded-lg ${theme.hoverSecondary} transition font-semibold ${theme.buttonCursor} w-full`}
                            onClick={(e) => {
                                e.preventDefault();
                                window.location.href = "/home";
                            }}
                        >
                            Sign Up
                        </button>
                    </div>
                )}
            </div>

            {/* Right Panel */}
            <div className={`${theme.background} w-2/3`}></div>
        </div>
    );
}
