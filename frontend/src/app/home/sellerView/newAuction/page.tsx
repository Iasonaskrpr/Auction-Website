"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createAuction } from "@/apiClient";

export default function NewAuction() {
    const router = useRouter();
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [successMessage, setSuccessMessage] = useState<string>("");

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

    const [formData, setFormData] = useState({
        name: "",
        buyPrice: "",
        firstBid: "",
        lat: "",
        lon: "",
        description: "",
        category: "",
    });

    const handleInputChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >
    ) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");

        const form = new FormData(e.currentTarget);
        const payload = {
            name: form.get("name") as string,
            buyPrice: Number(form.get("buyPrice")),
            firstBid: Number(form.get("firstBid")),
            lat: Number(form.get("lat")),
            lon: Number(form.get("lon")),
            description: form.get("description") as string,
            category: form.get("category") as string,
        };

        try {
            await createAuction(payload);
            setSuccessMessage("Auction created successfully!");
            router.push("/home/sellerView");
        } catch (err: any) {
            setErrorMessage(err.message[0] || "Failed to create auction");
        }
    };

    return (
        <div
            className="min-h-screen p-8"
            style={{ backgroundColor: colors.offWhite }}
        >
            <div className="flex justify-between items-center mb-8">
                <div
                    className="text-2xl font-bold"
                    style={{ color: colors.dark }}
                >
                    Create Auction
                </div>
            </div>

            <div className="fixed inset-0 flex items-center justify-center z-50 text-[#333030]">
                <div className="bg-[#d8ceae] p-6 rounded-xl w-full max-w-md">
                    <form
                        className="flex flex-col gap-3"
                        onSubmit={handleSubmit}
                    >
                        <input
                            type="text"
                            name="name"
                            placeholder="Item Name"
                            value={formData.name}
                            onChange={handleInputChange}
                            className="border p-2 rounded"
                            required
                        />
                        <input
                            type="number"
                            name="buyPrice"
                            placeholder="Buy Price"
                            value={formData.buyPrice}
                            onChange={handleInputChange}
                            className="border p-2 rounded"
                            min={0}
                            required
                        />
                        <input
                            type="number"
                            name="firstBid"
                            placeholder="First Bid"
                            value={formData.firstBid}
                            onChange={handleInputChange}
                            className="border p-2 rounded"
                            min={0}
                            required
                        />
                        <input
                            type="number"
                            name="lat"
                            placeholder="Latitude"
                            value={formData.lat}
                            onChange={handleInputChange}
                            className="border p-2 rounded"
                            min={-90}
                            max={90}
                            required
                        />
                        <input
                            type="number"
                            name="lon"
                            placeholder="Longitude"
                            value={formData.lon}
                            onChange={handleInputChange}
                            className="border p-2 rounded"
                            min={-180}
                            max={180}
                            required
                        />
                        <textarea
                            name="description"
                            placeholder="Description"
                            value={formData.description}
                            onChange={handleInputChange}
                            className="border p-2 rounded"
                            required
                        />
                        <select
                            name="category"
                            value={formData.category}
                            onChange={handleInputChange}
                            className="border p-2 rounded "
                        >
                            <option value="">Select Category</option>
                            <option value="ELECTRONICS">Electronics</option>
                            <option value="BOOKS">Books</option>
                            <option value="COLLECTIBLES">Collectibles</option>
                            <option value="FASHION">Fashion</option>
                            <option value="OTHER">Other</option>
                        </select>
                        <div className="flex justify-center gap-2 mt-4">
                            <button
                                type="button"
                                className="px-4 py-2 bg-[#4d5966] rounded text-white hover:bg-[#454f5aff] cursor-pointer"
                                onClick={() => router.push("/home/sellerView")}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 bg-[#667f59] rounded text-white hover:bg-[#5a6b4d] cursor-pointer"
                            >
                                Create
                            </button>
                        </div>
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
        </div>
    );
}
