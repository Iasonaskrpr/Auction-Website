"use client";

import { useState, useEffect } from "react";
import { logout, getCurrentUserInfo, searchAuctions } from "@/apiClient";
import { useRouter } from "next/navigation";
import {
    MapContainer,
    TileLayer,
    Marker,
    Circle,
    useMapEvents,
} from "react-leaflet";
import type { LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";

export default function BuyerView() {
    const [username, setUsername] = useState<string | null>(null);
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        q: "",
        category: "",
        lat: null as number | null,
        lon: null as number | null,
        radiusKm: 5,
        priceMin: "",
        priceMax: "",
        useLocation: false,
    });

    const router = useRouter();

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

    /* Fetch current user */
    useEffect(() => {
        (async () => {
            const userInfo = await getCurrentUserInfo();
            if (userInfo.info.username) {
                setUsername(userInfo.info.username);
            }
        })();
    }, []);

    /* Logout Handler */
    const handleLogout = async () => {
        await logout();
        router.push("/");
    };

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value, type, checked } = e.target as HTMLInputElement;
        if (name === "lat" || name === "lon" || name === "radiusKm") {
            setFormData((prev) => ({
                ...prev,
                [name]: value === "" ? null : Number(value),
            }));
        } else if (name === "useLocation") {
            setFormData((prev) => ({ ...prev, useLocation: checked }));
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleSearch = async () => {
        if (
            formData.q.trim() === "" &&
            formData.category === "" &&
            (!formData.useLocation || (formData.lat === null && formData.lon === null)) &&
            formData.priceMin.trim() === "" &&
            formData.priceMax.trim() === ""
        ) {
            alert("Please enter a search term or select a filter");
            return;
        }
        try {
            setLoading(true);
            console.log(formData.useLocation, formData.lat !== null, formData.lon !== null);
            const results = await searchAuctions({
                q: formData.q || undefined,
                category: formData.category || undefined,
                lat:
                    formData.useLocation && formData.lat !== null
                        ? formData.lat
                        : undefined,
                lon:
                    formData.useLocation && formData.lon !== null
                        ? formData.lon
                        : undefined,
                radiusKm:
                    formData.useLocation && formData.radiusKm !== null
                        ? formData.radiusKm
                        : undefined,
                priceMin: formData.priceMin
                    ? parseFloat(formData.priceMin)
                    : undefined,
                priceMax: formData.priceMax
                    ? parseFloat(formData.priceMax)
                    : undefined,
            });
            console.log(results);
            setSearchResults(results);
        } catch (err) {
            console.error("Failed to search auctions:", err);
            alert("Search failed");
        } finally {
            setLoading(false);
        }
    };

    // Component for handling map clicks
    function LocationSelector() {
        useMapEvents({
            click(e) {
                if (formData.useLocation) {
                    setFormData((prev) => ({
                        ...prev,
                        lat: e.latlng.lat,
                        lon: e.latlng.lng,
                    }));
                }
            },
        });
        return null;
    }

    const position: LatLngExpression =
        formData.lat !== null && formData.lon !== null
            ? [formData.lat, formData.lon]
            : [37.9838, 23.7275]; // Default: Athens

    return (
        <div
            className="min-h-screen p-8"
            style={{ backgroundColor: colors.offWhite }}
        >
            {/* Top Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4 sm:gap-0">
                <div className="text-[#333030] text-2xl font-bold hidden sm:block">
                    Welcome, {username}!
                </div>

                <div className="flex flex-wrap gap-2 sm:gap-4">
                    <div
                        className="px-4 py-2 rounded-lg shadow font-semibold cursor-pointer"
                        style={{ backgroundColor: colors.tanDark }}
                        onClick={() => alert("Open Messages")}
                    >
                        Messages
                    </div>

                    <button
                        className="px-4 py-2 rounded-lg font-semibold"
                        style={{
                            backgroundColor: colors.oliveLight,
                            color: colors.offWhite,
                        }}
                        onClick={() => router.push("/home/sellerView")}
                    >
                        Seller View
                    </button>

                    <button
                        className="px-4 py-2 rounded-lg font-semibold"
                        style={{
                            backgroundColor: colors.blueGray,
                            color: colors.offWhite,
                        }}
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            </div>

            {/* Main Section */}
            <div className="grid grid-cols-3 gap-6 w-[95%] mx-auto">
                {/* Left side */}
                <div className="col-span-2 flex flex-col gap-4 text-black">
                    {/* Search + Filters */}
                    <div className="flex flex-col gap-3 p-4 rounded-lg shadow bg-[#4d5966]">
                        <input
                            type="text"
                            name="q"
                            placeholder="Search for auctions..."
                            className="px-4 py-2 rounded border"
                            value={formData.q}
                            onChange={handleInputChange}
                        />

                        <select
                            name="category"
                            value={formData.category}
                            onChange={handleInputChange}
                            className="border p-2 rounded text-black"
                        >
                            <option value="">Select Category</option>
                            <option value="ELECTRONICS">Electronics</option>
                            <option value="BOOKS">Books</option>
                            <option value="COLLECTIBLES">Collectibles</option>
                            <option value="FASHION">Fashion</option>
                            <option value="OTHER">Other</option>
                        </select>

                        {/* Radius slider + checkbox */}
                        <div className="flex items-center gap-2">
                            <label className="text-white">Radius:</label>
                            <input
                                type="range"
                                min="1"
                                max="50"
                                step="1"
                                name="radiusKm"
                                value={formData.radiusKm || 5}
                                onChange={handleInputChange}
                                disabled={!formData.useLocation}
                            />
                            <span className="text-white">
                                {formData.radiusKm || 5} km
                            </span>
                            <label className="text-white flex items-center gap-1">
                                <input
                                    type="checkbox"
                                    name="useLocation"
                                    checked={formData.useLocation}
                                    onChange={handleInputChange}
                                />
                                Use location
                            </label>
                        </div>

                        {/* Price range */}
                        <div className="grid grid-cols-2 gap-2">
                            <input
                                type="number"
                                name="priceMin"
                                placeholder="Min Price"
                                className="p-2 border rounded"
                                value={formData.priceMin}
                                onChange={handleInputChange}
                            />
                            <input
                                type="number"
                                name="priceMax"
                                placeholder="Max Price"
                                className="p-2 border rounded"
                                value={formData.priceMax}
                                onChange={handleInputChange}
                            />
                        </div>

                        <button
                            className="px-4 py-2 rounded-lg font-semibold shadow"
                            style={{
                                backgroundColor: colors.oliveDark,
                                color: colors.offWhite,
                            }}
                            onClick={handleSearch}
                        >
                            {loading ? "Searching..." : "Search"}
                        </button>
                    </div>

                    {/* Auction Results */}
                    <div
                        className="rounded-xl shadow-md p-6 h-[60vh] overflow-y-auto"
                        style={{
                            backgroundColor: colors.tanLight,
                            color: colors.blueGray,
                        }}
                    >
                        {loading ? (
                            <p className="text-center">Loading...</p>
                        ) : searchResults.filter(
                              (a) => a.auctionerId !== username
                          ).length === 0 ? (
                            <p className="text-center">No results yet</p>
                        ) : (
                            searchResults
                                .filter((a) => a.auctionerId !== username)
                                .map((auction) => (
                                    <div
                                        key={auction.itemID}
                                        className="mb-4 p-4 rounded-lg shadow bg-white hover:shadow-lg cursor-pointer"
                                        onClick={() =>
                                            router.push(
                                                `buyerView/auction/${auction.itemID}`
                                            )
                                        }
                                    >
                                        <h3 className="font-bold text-lg mb-1">
                                            {auction.name}
                                        </h3>
                                        <p className="text-sm text-gray-700">
                                            {auction.description}
                                        </p>
                                    </div>
                                ))
                        )}
                    </div>
                </div>

                {/* Right side → Map */}
                <div className="rounded-xl shadow-md overflow-hidden h-[60vh]">
                    <MapContainer
                        center={position}
                        zoom={formData.lat !== null ? 13 : 5}
                        scrollWheelZoom={true}
                        className="h-full w-full"
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a>'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <LocationSelector />
                        {formData.lat !== null && formData.lon !== null && formData.useLocation && (
                            <>
                                <Marker position={position} />
                                <Circle
                                    center={position}
                                    radius={(formData.radiusKm || 5) * 1000}
                                    pathOptions={{
                                        color: "#667f59",
                                        fillColor: "#88985b",
                                        fillOpacity: 0.3,
                                    }}
                                />
                            </>
                        )}
                    </MapContainer>
                </div>
            </div>
        </div>
    );
}
