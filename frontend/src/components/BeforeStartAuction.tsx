"use client";

import React, { useState, useEffect } from "react";
import { Auction } from "@/components/types";
import { deleteAuction, editAuction, startAuction } from "@/apiClient";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { format } from "date-fns"; // lightweight date formatting

export default function BeforeStartAuctionCard({
    auction,
}: {
    auction: Auction;
}) {
    const colors = {
        dark: "#333030",
        deepPurple: "#423d4d",
        blueGray: "#4d5966",
        oliveDark: "#667f59",
        oliveLight: "#88985b",
        tanDark: "#b3b37e",
        tanLight: "#d8ceae",
        offWhite: "#f0f0e4",
        accentRed: "#88463fff",
        accentBlue: "#356483ff",
        accentGreen: "#306d4aff",
    };

    const [showEdit, setShowEdit] = useState(false);
    const [showStart, setShowStart] = useState(false);

    const [editForm, setEditForm] = useState({
        name: auction.name,
        firstBid: auction.firstBid,
        buyPrice: auction.buyPrice,
        lat: auction.lat,
        lon: auction.lon,
        description: auction.description,
        category: auction.category,
    });

    const [startForm, setStartForm] = useState({
        startsAt: "",
        endsAt: "",
    });

    useEffect(() => {
        const now = new Date();
        const formattedNow = now.toISOString().slice(0, 16); // "YYYY-MM-DDTHH:MM"
        setStartForm((prev) => ({ ...prev, startsAt: formattedNow }));
    }, []);

    const firstBidNumber = Number(auction.firstBid ?? 0);
    const buyPriceNumber = Number(auction.buyPrice ?? 0);

    const handleDelete = async (id: string) => {
        if (confirm("Are you sure you want to delete this auction?")) {
            await deleteAuction(id)
                .then(() => {
                    alert("Auction deleted successfully.");
                    window.location.reload();
                })
                .catch((error) => {
                    alert("Failed to delete auction. Please try again.");
                });
        }
    };

    const handleEdit = async () => {
        setShowEdit(false);
        try {
            await editAuction(auction.itemID, editForm).then(() => {
                alert("Auction updated successfully.");
                window.location.reload();
            });
        } catch (error: any) {
            alert("Error: " + error.message);
        }
    };

    const handleStart = async () => {
        setShowStart(false);

        try {
            if (!startForm.startsAt || !startForm.endsAt) {
                alert("Please enter both start and end times.");
                return;
            }

            await startAuction(
                auction.itemID,
                startForm.startsAt,
                startForm.endsAt
            )
                .then(() => {
                    alert("Auction times set successfully.");
                    window.location.reload();
                })
        } catch (error : any) {
            alert("Error: " + error.message);
        }
    };

    return (
        <div
            className="p-4 sm:p-6 md:p-8 rounded-2xl flex flex-col gap-3 transition-transform hover:scale-[1.02] w-full mx-auto"
            onClick={() =>  {}}
            style={{
                backgroundColor: colors.oliveDark,
                boxShadow: `0 8px 20px ${colors.dark}80`,
                color: colors.offWhite,
            }}
        >
            <h3 className="text-xl sm:text-2xl md:text-3xl font-bold">
                {auction.name}
            </h3>
            <p className="text-sm sm:text-base">
                <strong>Category:</strong> {auction.category}
            </p>
            <p className="text-sm sm:text-base">
                <strong>First Bid:</strong> ${firstBidNumber.toFixed(2)}
            </p>
            <p className="text-sm sm:text-base">
                <strong>Buy Price:</strong> ${buyPriceNumber.toFixed(2)}
            </p>
            <p className="text-sm sm:text-base">
                <strong>Location:</strong> Lat {auction.lat}, Lon {auction.lon}
            </p>
            <p className="text-sm sm:text-base">
                <strong>Description: </strong>
                {auction.description}
            </p>

            <p className="text-sm sm:text-base">
                <strong>Starts At:</strong>{" "}
                {auction.startedAt
                    ? new Date(auction.startedAt).toLocaleString(undefined, {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "numeric",
                          minute: "numeric",
                          second: "numeric",
                          hour12: false, // 24-hour format
                      })
                    : "Not specified"}
            </p>
            <p className="text-sm sm:text-base">
                <strong>Ends At:</strong>{" "}
                {auction.endsAt
                    ? new Date(auction.endsAt).toLocaleString(undefined, {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "numeric",
                          minute: "numeric",
                          second: "numeric",
                          hour12: false, // 24-hour format
                      })
                    : "Not specified"}
            </p>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mt-4">
                <button
                    className="flex-1 py-2 rounded-lg font-semibold transition hover:brightness-90 cursor-pointer"
                    style={{
                        backgroundColor: colors.accentRed,
                        color: colors.offWhite,
                    }}
                    onClick={() => handleDelete(auction.itemID)}
                >
                    Delete
                </button>
                <button
                    className="flex-1 py-2 rounded-lg font-semibold transition hover:brightness-90 cursor-pointer"
                    style={{
                        backgroundColor: colors.accentBlue,
                        color: colors.offWhite,
                    }}
                    onClick={() =>  setShowEdit(!showEdit)}
                >
                    Edit
                </button>
                <button
                    className="flex-1 py-2 rounded-lg font-semibold transition hover:brightness-90 cursor-pointer"
                    style={{
                        backgroundColor: colors.accentGreen,
                        color: colors.offWhite,
                    }}
                    onClick={() => setShowStart(!showStart)}
                >
                    Start
                </button>
            </div>

            {/* Edit Form */}
            {showEdit && (
                <div
                    className="mt-4 p-4 sm:p-6 rounded-xl shadow-lg flex flex-col gap-3 transition-all"
                    style={{
                        backgroundColor: colors.offWhite,
                        color: colors.dark,
                    }}
                >
                    <h4 className="text-lg sm:text-xl font-semibold border-b pb-2">
                        Edit Auction
                    </h4>
                    <div className="flex flex-row gap-2 items-center">
                        <h3 className="text-lg font-semibold">Name: </h3>
                        <input
                            type="text"
                            className="w-full p-2 border rounded border-gray-300"
                            placeholder="Name"
                            value={editForm.name}
                            onChange={(e) =>
                                setEditForm({
                                    ...editForm,
                                    name: e.target.value,
                                })
                            }
                        />
                    </div>
                    {/* Prices */}
                    <div className="flex flex-row gap-2 items-center">
                        <div className="flex flex-row gap-2 items-center">
                            <h3 className="text-lg font-semibold">
                                First Bid:{" "}
                            </h3>
                            <input
                                type="number"
                                className="p-2 border rounded border-gray-300"
                                placeholder="First Bid"
                                value={editForm.firstBid}
                                onChange={(e) =>
                                    setEditForm({
                                        ...editForm,
                                        firstBid: Number(e.target.value),
                                    })
                                }
                            />
                        </div>
                        <div className="flex flex-row gap-2 items-center">
                            <h3 className="text-lg font-semibold">
                                Buy Price:{" "}
                            </h3>
                            <input
                                type="number"
                                className="p-2 border rounded border-gray-300"
                                placeholder="Buy Price"
                                value={editForm.buyPrice}
                                onChange={(e) =>
                                    setEditForm({
                                        ...editForm,
                                        buyPrice: Number(e.target.value),
                                    })
                                }
                            />
                        </div>
                    </div>
                    {/* Location */}
                    <div className="flex flex-row gap-2 items-center ">
                        <div className="flex flex-row gap-2 items-center">
                            <h3 className="text-lg font-semibold">
                                Latitude:{" "}
                            </h3>
                            <input
                                type="number"
                                className="p-2 border rounded border-gray-300 "
                                placeholder="First Bid"
                                value={editForm.lat}
                                onChange={(e) =>
                                    setEditForm({
                                        ...editForm,
                                        lat: Number(e.target.value),
                                    })
                                }
                            />
                        </div>
                        <div className="flex flex-row gap-2 items-center ">
                            <h3 className="text-lg font-semibold">
                                Longitude:{" "}
                            </h3>
                            <input
                                type="number"
                                className="p-2 border rounded border-gray-300 "
                                placeholder="Longitude"
                                value={editForm.lon}
                                onChange={(e) =>
                                    setEditForm({
                                        ...editForm,
                                        lon: Number(e.target.value),
                                    })
                                }
                            />
                        </div>
                    </div>
                    <div className="flex flex-row gap-2 items-center">
                        <h3 className="text-lg font-semibold">Category: </h3>
                        <select
                            name="category"
                            value={editForm.category}
                            onChange={(e) =>
                                setEditForm({
                                    ...editForm,
                                    category: e.target.value,
                                })
                            }
                            className="border p-2 rounded w-full"
                        >
                            <option value="">Select Category</option>
                            <option value="ELECTRONICS">Electronics</option>
                            <option value="BOOKS">Books</option>
                            <option value="COLLECTIBLES">Collectibles</option>
                            <option value="FASHION">Fashion</option>
                            <option value="OTHER">Other</option>
                        </select>
                    </div>
                    <h3 className="text-lg font-semibold">Description:</h3>
                    <textarea
                        className="w-full p-2 border rounded border-gray-300"
                        placeholder="Description"
                        value={editForm.description}
                        onChange={(e) =>
                            setEditForm({
                                ...editForm,
                                description: e.target.value,
                            })
                        }
                    />
                    <div className="flex justify-end gap-2 flex-wrap mt-2">
                        <button
                            className="px-4 py-2 bg-gray-400 text-white rounded cursor-pointer"
                            onClick={() => setShowEdit(false)}
                        >
                            Cancel
                        </button>
                        <button
                            className="px-4 py-2 rounded cursor-pointer"
                            style={{
                                backgroundColor: colors.accentBlue,
                                color: colors.offWhite,
                            }}
                            onClick={handleEdit}
                        >
                            Save
                        </button>
                    </div>
                </div>
            )}

            {/* Start Form */}
            {showStart && (
                <div
                    className="mt-4 p-4 sm:p-6 rounded-xl shadow-lg flex flex-col gap-3 transition-all"
                    style={{
                        backgroundColor: colors.offWhite,
                        color: colors.dark,
                    }}
                >
                    <h4 className="text-lg sm:text-xl font-semibold border-b pb-2">
                        Start Auction
                    </h4>
                    <div className="flex flex-col sm:flex-row gap-2">
                        {/* Start Date */}
                        <div className="flex-1 flex flex-col gap-1">
                            <label className="text-sm font-medium">
                                Start Date & Time
                            </label>
                            <DatePicker
                                selected={
                                    startForm.startsAt
                                        ? new Date(startForm.startsAt)
                                        : null
                                }
                                onChange={(date: Date | null) =>
                                    setStartForm({
                                        ...startForm,
                                        startsAt: date
                                            ? format(
                                                  date,
                                                  "yyyy-MM-dd HH:mm:ss"
                                              )
                                            : "",
                                    })
                                }
                                showTimeSelect
                                timeFormat="HH:mm:ss"
                                timeIntervals={1}
                                dateFormat="dd-MM-yyyy HH:mm:ss"
                                className="w-full p-2 border rounded border-gray-300"
                            />
                        </div>

                        {/* End Date */}
                        <div className="flex-1 flex flex-col gap-1">
                            <label className="text-sm font-medium">
                                End Date & Time
                            </label>
                            <DatePicker
                                selected={
                                    startForm.endsAt
                                        ? new Date(startForm.endsAt)
                                        : null
                                }
                                onChange={(date: Date | null) =>
                                    setStartForm({
                                        ...startForm,
                                        endsAt: date
                                            ? format(
                                                  date,
                                                  "yyyy-MM-dd HH:mm:ss"
                                              )
                                            : "",
                                    })
                                }
                                showTimeSelect
                                timeFormat="HH:mm:ss"
                                timeIntervals={1}
                                dateFormat="dd-MM-yyyy HH:mm:ss"
                                className="w-full p-2 border rounded border-gray-300"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-2 flex-wrap mt-2">
                        <button
                            className="px-4 py-2 bg-gray-400 text-white rounded cursor-pointer"
                            onClick={() => setShowStart(false)}
                        >
                            Cancel
                        </button>
                        <button
                            className="px-4 py-2 rounded cursor-pointer"
                            style={{
                                backgroundColor: colors.accentGreen,
                                color: colors.offWhite,
                            }}
                            onClick={handleStart}
                        >
                            Start
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
