"use client";

import { useEffect, useState } from "react";
import {
    fetchWithAuth,
    logout,
    approveUser,
    approveAllUsers,
    deleteUsers,
    downloadXML,
} from "@/apiClient";
import { useRouter } from "next/navigation";

type User = {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
    isVerified: boolean;
};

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

export default function AdminPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const router = useRouter();

    useEffect(() => {
        (async () => {
            try {
                const data = await fetchWithAuth("/admin/users");
                setUsers(data);
            } catch (err: any) {
                setError(`Failed to fetch users: ${err.message || err}`);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const handleLogout = async () => {
        try {
            await logout();
            router.push("/");
        } catch {
            alert("Logout failed. Please try again.");
        }
    };

    const handleClick = (user: User) => {
        router.push(`/admin/user/${user.username}`);
    };

    const handleApproveUser = async (username: string) => {
        try {
            await approveUser([username]);
            setUsers(
                users.map((u) =>
                    u.username === username ? { ...u, isVerified: true } : u
                )
            );
        } catch (err: any) {
            alert("Failed to approve user: " + (err.message || err));
        }
    };

    const handleDeleteUser = async (username: string) => {
        if (!confirm("Are you sure you want to delete this user?")) return;
        try {
            await deleteUsers([username]);
            setUsers(users.filter((u) => u.username !== username));
        } catch (err: any) {
            alert("Failed to delete user: " + (err.message || err));
        }
    };

    const handleApproveAll = async () => {
        try {
            await approveAllUsers();
            setUsers(users.map((u) => ({ ...u, isVerified: true })));
        } catch (err: any) {
            alert("Failed to approve all users: " + (err.message || err));
        }
    };

    const handleDownload = async () => {
        try {
            const xmlData = await downloadXML();
            console.log(xmlData);
            const blob = new Blob([xmlData], { type: "application/xml" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "auctions.xml";
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (err: any) {
            alert("Failed to download XML: " + (err.message || err));
        }
    };


    if (loading)
        return <p style={{ color: colors.blueGray }}>Loading users...</p>;
    if (error) return <p style={{ color: "red" }}>{error}</p>;

    return (
        <div
            className="min-h-screen p-4 sm:p-10"
            style={{ backgroundColor: colors.offWhite }}
        >
            {/* Admin Greeting + Buttons */}
            <div className="mb-4 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h1
                    className="text-3xl font-bold"
                    style={{ color: colors.dark }}
                >
                    Welcome, Admin!
                </h1>
                <div className="flex gap-4 flex-wrap">
                    <button
                        className="bg-[#4d5966] text-white py-2 px-4 rounded-lg font-semibold transition-colors hover:bg-[#423d4d]  cursor-pointer"
                        onClick={handleDownload}
                    >
                        Download XML
                    </button>
                    <button
                        className="bg-[#4d5966] text-white py-2 px-4 rounded-lg font-semibold transition-colors hover:bg-[#423d4d]  cursor-pointer"
                        onClick={handleLogout}
                    >
                        Log Out
                    </button>
                </div>
            </div>

            {/* Approve All Button */}
            <div className="mb-4 flex justify-end">
                <button
                    className="bg-green-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-green-700 transition-colors  cursor-pointer"
                    onClick={handleApproveAll}
                >
                    Approve All
                </button>
            </div>

            {/* User List */}
            <div
                className="max-w-3xl mx-auto rounded-2xl shadow-lg p-4 sm:p-6 h-[70vh] flex flex-col"
                style={{ backgroundColor: colors.tanLight }}
            >
                <h2
                    className="text-2xl font-semibold mb-4"
                    style={{ color: colors.deepPurple }}
                >
                    User List
                </h2>
                <div className="overflow-y-auto flex-1 pr-2 sm:pr-4">
                    <ul className="space-y-2">
                        {users.map((user) => (
                            <li
                                key={user.username}
                                className="py-3 px-4 rounded-lg border flex justify-between items-center hover:bg-[#667f59] cursor-pointer"
                                style={{
                                    borderColor: colors.oliveLight,
                                    borderWidth: "2px",
                                }}
                                onClick={() => handleClick(user)}
                            >
                                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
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
                                </div>
                                <div className="flex gap-2 mt-2 sm:mt-0">
                                    {!user.isVerified && (
                                        <button
                                            className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 transition-colors cursor-pointer"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleApproveUser(
                                                    user.username
                                                );
                                            }}
                                        >
                                            Approve
                                        </button>
                                    )}
                                    <button
                                        className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition-colors cursor-pointer"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteUser(user.username);
                                        }}
                                    >
                                        X
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}
