"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createAuction } from "@/apiClient";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import type { LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

const markerIcon = new L.Icon({
    iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

export default function NewAuction() {
    const router = useRouter();
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [successMessage, setSuccessMessage] = useState<string>("");

    const colors = {
        dark: "#333030",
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

    // 📍 Handle selecting location on map
    function LocationMarker() {
        useMapEvents({
            click(e) {
                setFormData({
                    ...formData,
                    lat: e.latlng.lat.toString(),
                    lon: e.latlng.lng.toString(),
                });
            },
        });

        return formData.lat && formData.lon ? (
            <Marker
                position={[parseFloat(formData.lat), parseFloat(formData.lon)]}
                icon={markerIcon}
            />
        ) : null;
    }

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

        if (!formData.lat || !formData.lon) {
            setErrorMessage("Please select a location on the map.");
            return;
        }

        const payload = {
            name: formData.name,
            buyPrice: Number(formData.buyPrice),
            firstBid: Number(formData.firstBid),
            lat: Number(formData.lat),
            lon: Number(formData.lon),
            description: formData.description,
            category: formData.category,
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

                        {/* 🌍 Map Picker */}
                        <div className="h-64 w-full rounded-lg overflow-hidden border">
                            <MapContainer
                                center={[37.9838, 23.7275]} // Default center (Athens)
                                zoom={5}
                                scrollWheelZoom={true}
                                className="h-full w-full"
                            >
                                <TileLayer
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />
                                <LocationMarker />
                            </MapContainer>
                        </div>
                        {formData.lat && formData.lon && (
                            <p className="text-sm text-gray-700 text-center">
                                Selected: {formData.lat}, {formData.lon}
                            </p>
                        )}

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
