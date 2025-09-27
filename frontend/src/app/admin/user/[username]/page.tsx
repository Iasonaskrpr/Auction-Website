"use client";

import { useParams } from "next/navigation";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import CountrySelect from "@/components/CountrySelect";
import { getUserInformation, editCurrentUser } from "@/apiClient";

export default function UserEditPage() {
    const params = useParams();
    const username = params.username as string;
    const [user, setUser] = useState<any>({});
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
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
        input: "border border-[#88985b] p-3 rounded-lg focus:outline-none focus:ring-0 focus:border-[#4d5966] focus:border-2 text-[#3B1F0B]",
        buttonCursor: "cursor-pointer",
    };

    /** Fetch user info when a user is selected */
    useEffect(() => {
        if (username) {
            getUserInformation(username)
                .then((data) => {
                    setUser(data);
                })
                .catch(() => setErrorMessage("Failed to load user info"));
        }
    }, [username]);

    /** Handle form submit */
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");

        const form = new FormData(e.currentTarget);
        const payload = {
            username: user.username, // required
            email: (form.get("email") as string) || undefined,
            firstName: (form.get("firstName") as string) || undefined,
            middleName: (form.get("middleName") as string) || undefined,
            lastName: (form.get("lastName") as string) || undefined,
            phone: (form.get("phone") as string) || undefined,
            country: (form.get("country") as string) || undefined,
            afm: (form.get("taxId") as string) || undefined,
            address: (form.get("address") as string) || undefined,
            postcode: (form.get("postalCode") as string) || undefined,
        };

        try {
            await editCurrentUser(payload);
            setSuccessMessage("User information updated successfully");
            router.push("/admin");
        } catch (err: any) {
            setErrorMessage(err.message[0] || "Failed to update user info");
        }

    };

    return (
        <div className="flex items-center justify-center h-screen w-screen bg-[#d8ceae]">
            <div
                className={`${theme.panelBg} rounded-lg shadow-lg p-8 w-full max-w-md flex flex-col gap-4`}
            >
                <h1
                    className={`text-2xl font-bold mb-4 ${theme.capitalText} text-center`}
                >
                    Edit User Information
                </h1>

                <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
                    <h2 className={`text-lg font-semibold ${theme.capitalText}`}>
                        Email:
                    </h2>
                    <input
                        name="email"
                        type="email"
                        placeholder="Email"
                        defaultValue={user.email || ""}
                        className={theme.input}
                    />
                    <h2 className={`text-lg font-semibold ${theme.capitalText}`}>
                        First, Middle & Last Name:
                    </h2>
                    <input
                        name="firstName"
                        type="text"
                        placeholder="First Name"
                        defaultValue={user.info?.firstName || ""}
                        className={theme.input}
                    />
                    <input
                        name="middleName"
                        type="text"
                        placeholder="Middle Name (Optional)"
                        defaultValue={user.info?.middleName || ""}
                        className={theme.input}
                    />
                    <input
                        name="lastName"
                        type="text"
                        placeholder="Last Name"
                        defaultValue={user.info?.lastName || ""}
                        className={theme.input}
                    />
                    <h2 className={`text-lg font-semibold ${theme.capitalText}`}>
                        Contact & Address Information:
                    </h2>
                    <input
                        name="phone"
                        type="text"
                        placeholder="Phone"
                        defaultValue={user.info?.phone || ""}
                        className={theme.input}
                    />
                    <CountrySelect
                        name="country"
                        value={user.info?.country || ""}
                        className={theme.input}
                    />
                    <input
                        name="address"
                        type="text"
                        placeholder="Address"
                        defaultValue={user.info?.address || ""}
                        className={theme.input}
                    />
                    <h2 className={`text-lg font-semibold ${theme.capitalText}`}>
                        Tax & Postal Information:
                    </h2>
                    <input
                        name="taxId"
                        type="text"
                        placeholder="Tax ID (ΑΦΜ)"
                        defaultValue={user.info?.afm || ""}
                        className={theme.input}
                    />
                    <input
                        name="postalCode"
                        type="text"
                        placeholder="Postal Code"
                        defaultValue={user.info?.postcode || ""}
                        className={theme.input}
                    />

                    <button
                        type="submit"
                        className={`cursor-pointer ${theme.primary} ${theme.primaryText} py-3 rounded-lg ${theme.hoverPrimary} transition ${theme.buttonCursor}`}
                    >
                        Save Changes
                    </button>
                    <button
                        type="button"
                        className={`cursor-pointer ${theme.secondary} ${theme.secondaryText} py-3 rounded-lg ${theme.hoverSecondary} transition ${theme.buttonCursor}`}
                        onClick={() => router.push("/admin")}
                    >
                        Cancel
                    </button>
                </form>

                {errorMessage && (
                    <p className="text-red-600 mt-2 text-sm text-center">
                        {errorMessage}
                    </p>
                )}
                {successMessage && (
                    <p className="text-green-600 mt-2 text-sm text-center">
                        {successMessage}
                    </p>
                )}
            </div>
        </div>
    );
}
