"use client";

import React from "react";
import { resetPassword } from "@/apiClient";

export default function ForgotPassword() {
    const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

    const colors = {
        dark: "#333030",
        deepPurple: "#423d4d",
        blueGray: "#4d5966",
        oliveDark: "#667f59",
        oliveLight: "#88985b",
        tanDark: "#b3b37e",
        tanLight: "#d8ceae",
        offWhite: "#f0f0e4",
    };

    const handlePwdChange = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMessage("");

        const form = new FormData(e.currentTarget);
        const username = form.get("username") as string;
        const newPassword = form.get("newPassword") as string;
        const confirmPassword = form.get("confirmPassword") as string;

        /** Validate passwords */
        if (newPassword !== confirmPassword) {
            setErrorMessage("Passwords do not match!");
            return;
        }

        try {
            /** Call API → already returns JSON or throws on error */
            const result = await resetPassword(username, newPassword);

            alert("Password reset successful!");
            console.log("Reset result:", result);
        } catch (error: any) {
            setErrorMessage(error.message || "Failed to reset password");
        }
    };

    return (
        <div
            className="flex items-center justify-center h-screen w-screen"
            style={{ backgroundColor: colors.offWhite }}
        >
            <div
                className="flex flex-col items-center justify-center p-10 rounded-2xl shadow-xl w-full max-w-md"
                style={{ backgroundColor: colors.tanLight }}
            >
                <h1
                    className="text-3xl font-bold mb-6"
                    style={{ color: colors.dark }}
                >
                    Reset Your Password
                </h1>

                <p
                    className="mb-6 text-center text-lg"
                    style={{ color: colors.oliveDark }}
                >
                    Please enter your new password. Your change must be approved
                    by an admin before you can sign in again.
                </p>

                <form
                    className="flex flex-col gap-4 w-full"
                    onSubmit={handlePwdChange}
                >
                    <input
                        type="text"
                        name="username"
                        placeholder="Username"
                        className="border border-[#333030] p-3 rounded-lg focus:outline-none focus:ring-0 focus:border-[#667f59]  text-[#4d5966]"
                    />
                    <input
                        type="password"
                        name="newPassword"
                        placeholder="New Password"
                        className="border border-[#333030] p-3 rounded-lg focus:outline-none focus:ring-0 focus:border-[#667f59]  text-[#4d5966]"
                    />
                    <input
                        type="password"
                        name="confirmPassword"
                        placeholder="Confirm New Password"
                        className="border border-[#333030] p-3 rounded-lg focus:outline-none focus:ring-0 focus:border-[#667f59] text-[#4d5966]"
                    />

                    <button
                        type="submit"
                        className="bg-[#4d5966] text-white py-3 rounded-lg font-semibold transition-colors cursor-pointer hover:bg-[#423d4d]"
                    >
                        Submit
                    </button>
                </form>

                {errorMessage && (
                    <p className="text-red-600 mt-2 text-sm sm:text-base">
                        {errorMessage}
                    </p>
                )}
            </div>
        </div>
    );
}
