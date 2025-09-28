"use client";

import { useState, useEffect } from "react";
import {
    getCurrentUserInfo,
    getIncomingMessages,
    getOutgoingMessages,
    sendMessage,
    giveSellerRating,
    getUserSellerRating,
} from "@/apiClient";
import { useRouter } from "next/navigation";
import { Plus, Star } from "lucide-react";

export default function MessagesPage() {
    const router = useRouter();
    const [userInfo, setUserInfo] = useState<any>(null);
    const [availableUsers, setAvailableUsers] = useState<string[]>([]);
    const [selectedUser, setSelectedUser] = useState<string | null>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [expandedMessages, setExpandedMessages] = useState<Set<string>>(
        new Set()
    );
    const [showForm, setShowForm] = useState(false);
    const [newTitle, setNewTitle] = useState("");
    const [newContent, setNewContent] = useState("");
    const [sellerRating, setSellerRating] = useState<number | null>(null);
    const [sellerRatingDesc, setSellerRatingDesc] = useState("");
    const [sellerRatingsInfo, setSellerRatingsInfo] = useState<any>(null);

    const colors = {
        dark: "#333030",
        deepPurple: "#423d4d",
        blueGray: "#4d5966",
        oliveDark: "#667f59",
        oliveLight: "#88985b",
        tanDark: "#b3b37e",
        tanLight: "#d8ceae",
        offWhite: "#f0f0e4",
        bookmarkHighlight: "#ffe4b5",
    };

    useEffect(() => {
        (async () => {
            try {
                const info = await getCurrentUserInfo();
                setUserInfo(info);
            } catch (error: any) {
                alert(error.message || "Failed to fetch user info");
            }
        })();
    }, []);

    useEffect(() => {
        if (userInfo) {
            setAvailableUsers(userInfo.canMessageSeller || []);
        }
    }, [userInfo]);

    const fetchMessagesAndRatings = async (user: string) => {
        try {
            const incoming = await getIncomingMessages();
            const outgoing = await getOutgoingMessages();

            const userMessages = [
                ...(incoming || []).filter(
                    (m: any) => m.senderId === user || m.receiverId === user
                ),
                ...(outgoing || []).filter(
                    (m: any) => m.senderId === user || m.receiverId === user
                ),
            ];

            // Sort chronologically
            userMessages.sort(
                (a: any, b: any) =>
                    new Date(a.createdAt).getTime() -
                    new Date(b.createdAt).getTime()
            );

            setMessages(userMessages);

            const ratings = await getUserSellerRating(user);
            setSellerRatingsInfo(ratings);
        } catch (error: any) {
            alert(error.message || "Failed to load messages or ratings");
        }
    };

    useEffect(() => {
        if (selectedUser) fetchMessagesAndRatings(selectedUser);
    }, [selectedUser]);

    const handleSendMessage = async () => {
        if (!selectedUser) return;
        try {
            await sendMessage(newTitle, newContent, selectedUser);
            setNewTitle("");
            setNewContent("");
            setShowForm(false);
            await fetchMessagesAndRatings(selectedUser);
        } catch (error: any) {
            alert(error.message || "Failed to send message");
        }
    };

    const handleSubmitRating = async () => {
        if (!selectedUser || !sellerRating) return;
        try {
            await giveSellerRating(
                sellerRating,
                sellerRatingDesc,
                selectedUser
            );
            setSellerRating(null);
            setSellerRatingDesc("");
            const ratings = await getUserSellerRating(selectedUser);
            setSellerRatingsInfo(ratings);
        } catch (error: any) {
            alert(error.message || "Failed to submit rating");
        }
    };

    const toggleMessageExpand = (id: string) => {
        setExpandedMessages((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

    return (
        <div
            className="flex h-screen overflow-hidden"
            style={{ backgroundColor: colors.dark }}
        >
            {/* Sidebar */}
            <aside
                className="w-64 p-4 overflow-y-auto"
                style={{ backgroundColor: colors.deepPurple }}
            >
                <button
                    onClick={() => router.push("/home/buyerView/")}
                    className="w-full mb-4 p-2 rounded-lg font-medium text-center cursor-pointer font-semibold"
                    style={{
                        backgroundColor: colors.oliveLight,
                        color: colors.offWhite,
                    }}
                >
                    Back
                </button>

                <h2
                    className="text-lg font-semibold mb-4"
                    style={{ color: colors.offWhite }}
                >
                    Available Users
                </h2>
                <ul className="space-y-2 text-black">
                    {availableUsers.map((username) => (
                        <li
                            key={username}
                            onClick={() => setSelectedUser(username)}
                            className="p-2 rounded-lg hover:opacity-80 cursor-pointer text-center font-medium font-semibold text-lg "
                            style={{
                                backgroundColor:
                                    selectedUser === username
                                        ? colors.bookmarkHighlight
                                        : colors.blueGray,
                            }}
                        >
                            {username}
                        </li>
                    ))}
                </ul>
            </aside>

            {/* Main Chat Area */}
            <main
                className="flex-1 flex flex-col p-6 overflow-hidden"
                style={{ backgroundColor: colors.oliveDark }}
            >
                {selectedUser ? (
                    <>
                        {/* Header */}
                        <div className="flex items-center justify-between mb-4">
                            <h2
                                className="text-xl font-bold"
                                style={{ color: colors.offWhite }}
                            >
                                Chat with {selectedUser}
                            </h2>
                            {sellerRatingsInfo && (
                                <p style={{ color: colors.offWhite }}>
                                    Avg Rating:{" "}
                                    {sellerRatingsInfo.average?.toFixed(1) ??
                                        "N/A"}{" "}
                                    ⭐
                                </p>
                            )}
                        </div>

                        {/* Messages */}
                        <div
                            className="flex-1 overflow-y-auto p-4 rounded-lg mb-4 text-black"
                            style={{ backgroundColor: colors.tanLight }}
                        >
                            {messages.length === 0 ? (
                                <p style={{ color: colors.dark }}>
                                    No messages yet.
                                </p>
                            ) : (
                                messages.map((msg: any) => (
                                    <div
                                        key={msg.messageId}
                                        className={`p-2 mb-2 rounded-lg cursor-pointer max-w-md break-words ${
                                            msg.senderId ===
                                            userInfo?.info.username
                                                ? "self-end bg-blue-400"
                                                : "self-start bg-gray-400"
                                        }`}
                                        onClick={() =>
                                            toggleMessageExpand(msg.messageId)
                                        }
                                    >
                                        <p className="font-semibold ">
                                            {msg.messageTitle}
                                        </p>
                                        {expandedMessages.has(
                                            msg.messageId
                                        ) && (
                                            <>
                                                <p className="mt-1">
                                                    {msg.messageBody}
                                                </p>
                                                <span className="text-xs text-gray-600">
                                                    {new Date(
                                                        msg.createdAt
                                                    ).toLocaleString()}
                                                </span>
                                            </>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>

                        {/* New Message Form */}
                        {!showForm ? (
                            <button
                                onClick={() => setShowForm(true)}
                                className="flex items-center justify-center w-10 h-10 rounded-full cursor-pointer mb-4"
                                style={{
                                    backgroundColor: colors.oliveLight,
                                    color: colors.offWhite,
                                }}
                            >
                                <Plus />
                            </button>
                        ) : (
                            <div
                                className="mb-4 p-4 rounded-lg text-black "
                                style={{ backgroundColor: colors.tanDark }}
                            >
                                <input
                                    type="text"
                                    placeholder="Title"
                                    value={newTitle}
                                    onChange={(e) =>
                                        setNewTitle(e.target.value)
                                    }
                                    className="w-full p-2 mb-2 rounded border border-gray-800 font-semibold"
                                />
                                <textarea
                                    placeholder="Message"
                                    value={newContent}
                                    onChange={(e) =>
                                        setNewContent(e.target.value)
                                    }
                                    className="w-full p-2 mb-2 rounded border border-gray-800"
                                />
                                <div className="flex justify-start gap-2">
                                    <button
                                        onClick={handleSendMessage}
                                        className="px-4 py-2 rounded font-semibold  cursor-pointer"
                                        style={{
                                            backgroundColor: colors.oliveDark,
                                            color: colors.offWhite,
                                        }}
                                    >
                                        Send
                                    </button>
                                    <button
                                        onClick={() => setShowForm(false)}
                                        className="px-4 py-2 rounded font-semibold  cursor-pointer"
                                        style={{
                                            backgroundColor: colors.oliveDark,
                                            color: colors.offWhite,
                                        }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Rating Section */}
                        <div
                            className="mt-4 p-4 rounded-lg"
                            style={{ backgroundColor: colors.tanLight }}
                        >
                            <p
                                className="font-semibold mb-2"
                                style={{ color: colors.dark }}
                            >
                                Rate this Seller
                            </p>
                            <div className="flex items-center mb-2 space-x-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                        key={star}
                                        onClick={() => setSellerRating(star)}
                                        className={`cursor-pointer ${
                                            sellerRating && sellerRating >= star
                                                ? "text-yellow-500"
                                                : "text-gray-600"
                                        }`}
                                    />
                                ))}
                            </div>
                            <textarea
                                placeholder="Leave a description..."
                                value={sellerRatingDesc}
                                onChange={(e) =>
                                    setSellerRatingDesc(e.target.value)
                                }
                                className="w-full p-2 mb-2 rounded  border border-gray-800 text-black"
                            />
                            <button
                                onClick={handleSubmitRating}
                                className="px-4 py-2 rounded"
                                style={{
                                    backgroundColor: colors.oliveLight,
                                    color: colors.offWhite,
                                }}
                            >
                                Submit Rating
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center">
                        <p style={{ color: colors.offWhite }}>
                            Select a user to start chatting
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
}
