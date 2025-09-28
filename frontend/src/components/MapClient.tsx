"use client";

import React, { useState, useMemo } from "react";
import {
    MapContainer,
    TileLayer,
    Marker,
    Circle,
    useMapEvents,
} from "react-leaflet";
import type { LatLngExpression } from "leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Marker icon
const markerIcon = new L.Icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

// Updated FormData type: radiusKm can be null
type FormData = {
    q: string;
    category: string;
    lat: number | null;
    lon: number | null;
    radiusKm: number;
    priceMin: string;
    priceMax: string;
    useLocation: boolean;
};

export default function MapClient({
    formData,
    setFormData,
}: {
    formData: FormData;
    setFormData: React.Dispatch<React.SetStateAction<FormData>>;
}) {
    const [mapReady, setMapReady] = useState(false);

    // Handle map clicks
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
            : [37.9838, 23.7275]; // default Athens

    return (
        <MapContainer
            center={position}
            zoom={formData.lat !== null ? 13 : 5}
            scrollWheelZoom
            className="h-full w-full"
            key={formData.useLocation.toString()}
            whenReady={() => setMapReady(true)} // no parameters
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <LocationSelector />
            {mapReady &&
                formData.lat !== null &&
                formData.lon !== null &&
                formData.useLocation && (
                    <>
                        <Marker position={position} icon={markerIcon} />
                        <Circle
                            center={position}
                            radius={(formData.radiusKm ?? 5) * 1000}
                            pathOptions={{
                                color: "#667f59",
                                fillColor: "#88985b",
                                fillOpacity: 0.3,
                            }}
                        />
                    </>
                )}
        </MapContainer>
    );
}
