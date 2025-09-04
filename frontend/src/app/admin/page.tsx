"use client";

import { useState } from "react";

type User = {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
};

export default function AdminPage() {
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

    const [users] = useState<User[]>([
        { id: 1, username: "john_doe", firstName: "John", lastName: "Doe" },
        { id: 2, username: "jane_smith", firstName: "Jane", lastName: "Smith" },
        { id: 3, username: "alex_jones", firstName: "Alex", lastName: "Jones" },
        {
            id: 4,
            username: "emily_white",
            firstName: "Emily",
            lastName: "White",
        },
        {
            id: 5,
            username: "michael_brown",
            firstName: "Michael",
            lastName: "Brown",
        },
        {
            id: 6,
            username: "sarah_clark",
            firstName: "Sarah",
            lastName: "Clark",
        },
        { id: 7, username: "david_lee", firstName: "David", lastName: "Lee" },
        {
            id: 8,
            username: "lisa_martin",
            firstName: "Lisa",
            lastName: "Martin",
        },
        {
            id: 9,
            username: "chris_evans",
            firstName: "Chris",
            lastName: "Evans",
        },
        {
            id: 10,
            username: "nina_wilson",
            firstName: "Nina",
            lastName: "Wilson",
        },
    ]);

    const handleClick = (user: User) => {
        window.location.href = "/admin/user/" + user.username;
    };

    return (
        <div
            className="min-h-screen p-10"
            style={{ backgroundColor: colors.offWhite }}
        >
            {/* Admin Greeting + Buttons */}
            <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h1
                    className="text-3xl font-bold"
                    style={{ color: colors.dark }}
                >
                    Welcome, Admin!
                </h1>
                <div className="flex gap-4">
                    <button
                        className="bg-[#4d5966] text-white py-2 px-4 rounded-lg font-semibold transition-colors cursor-pointer hover:bg-[#423d4d]"
                        onClick={(e) => {
                            /* BACKEND INTEGRATION HERE */
                            e.preventDefault();
                            alert("Downloading XML...");
                        }}
                    >
                        Download XML
                    </button>
                    <button
                        className="bg-[#4d5966] text-white py-2 px-4 rounded-lg font-semibold transition-colors cursor-pointer hover:bg-[#423d4d]"
                        onClick={(e) => {
                            /* BACKEND INTEGRATION HERE */
                            e.preventDefault();
                            window.location.href = "/";
                        }}
                    >
                        Log Out
                    </button>
                </div>
            </div>

            {/* User List Container */}
            <div
                className="max-w-3xl mx-auto rounded-2xl shadow-lg p-6 h-[70vh] flex flex-col"
                style={{ backgroundColor: colors.tanLight }}
            >
                <h2
                    className="text-2xl font-semibold mb-4"
                    style={{ color: colors.deepPurple }}
                >
                    User List
                </h2>

                <div className="overflow-y-auto flex-1 pr-4">
                    <ul className="space-y-2">
                        {users.map((user) => (
                            <li
                                key={user.id}
                                onClick={() => handleClick(user)}
                                className="py-3 px-4 cursor-pointer rounded-lg border transition"
                                style={{
                                    borderColor: colors.oliveLight,
                                    borderWidth: "2px",
                                }}
                                onMouseEnter={(e) =>
                                    (e.currentTarget.style.backgroundColor =
                                        colors.oliveLight)
                                }
                                onMouseLeave={(e) =>
                                    (e.currentTarget.style.backgroundColor =
                                        "transparent")
                                }
                            >
                                <div
                                    style={{ color: colors.dark }}
                                    className="font-medium"
                                >
                                    {user.username}
                                </div>
                                <div
                                    style={{ color: colors.oliveDark }}
                                    className="text-sm"
                                >
                                    {user.firstName} {user.lastName}
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}
