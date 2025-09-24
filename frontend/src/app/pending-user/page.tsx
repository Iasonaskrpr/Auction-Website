"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth, logout } from "@/apiClient";
import { useRouter } from "next/navigation";

type User = {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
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

export default function PendingUserPage() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const router = useRouter();

    useEffect(() => {
        (async () => {
            try {
                const data = await fetchWithAuth("/me/myInfo");
                setUser(data.info);
            } catch (err: any) {
                setError(`Failed to load user info: ${err.message || err}`);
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

    if (loading) return <p style={{ color: colors.blueGray }}>Loading user info...</p>;
    if (error) return <p style={{ color: "red" }}>{error}</p>;

    return (
        <div className="min-h-screen p-4 sm:p-10" style={{ backgroundColor: colors.offWhite }}>
            <div className="max-w-md mx-auto rounded-2xl shadow-lg p-6 sm:p-8"
                style={{ backgroundColor: colors.tanLight }}
            >
                <h1 className="text-3xl font-bold mb-4" style={{ color: colors.dark }}>
                    Hello, {user?.firstName}!
                </h1>
                <p className="text-lg mb-6" style={{ color: colors.deepPurple }}>
                    Your account is currently pending verification by an admin. 
                    You will be able to access the full features once approved.
                </p>
                <div className="flex flex-col sm:flex-row sm:justify-end gap-4">
                    <button
                        className="bg-[#4d5966] text-white py-2 px-4 rounded-lg font-semibold transition-colors hover:bg-[#423d4d]"
                        onClick={handleLogout}
                    >
                        Log Out
                    </button>
                </div>
            </div>
        </div>
    );
}
