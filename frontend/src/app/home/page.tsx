"use client";

import {getCurrentUserInfo} from "@/apiClient";
import { useEffect, useState } from "react";


export default function Home() {

    const [username, setUsername] = useState<string | null>(null);

    useEffect(() => {
        (async () => {
            try{
                const userInfo = await getCurrentUserInfo();
                if (userInfo.info.username) { 
                    setUsername(userInfo.info.username);
                }
                else{
                    setUsername("Guest");
                }
            }
            catch(error){
                    setUsername("Guest");
            }
        })();
    }, []);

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

    return (
        <div
            className="flex items-center justify-center min-h-screen w-full px-4"
            style={{ backgroundColor: colors.offWhite }}
        >
            <div
                className="flex flex-col items-center justify-center p-6 sm:p-10 rounded-2xl shadow-xl w-full max-w-md sm:max-w-2xl"
                style={{ backgroundColor: colors.tanLight }}
            >
                <h1
                    className="text-2xl sm:text-3xl font-bold mb-6 text-center"
                    style={{ color: colors.dark }}
                >
                    Welcome, {username}!
                </h1>

                <p
                    className="mb-8 text-center text-base sm:text-lg"
                    style={{ color: colors.oliveDark }}
                >
                    Please choose the role you want to proceed with:
                </p>

                <div className="flex flex-col md:flex-row gap-4 sm:gap-6 w-full justify-center">
                    <button
                        className="w-full md:w-auto px-6 py-3 rounded-lg font-semibold transition-colors cursor-pointer"
                        style={{
                            backgroundColor: colors.oliveLight,
                            color: colors.offWhite,
                        }}
                        onMouseEnter={(e) =>
                            (e.currentTarget.style.backgroundColor = "#667f59")
                        }
                        onMouseLeave={(e) =>
                            (e.currentTarget.style.backgroundColor =
                                colors.oliveLight)
                        }
                        onClick={() =>
                            (window.location.href = "/home/sellerView")
                        }
                    >
                        Seller
                    </button>

                    <button
                        className="w-full md:w-auto px-6 py-3 rounded-lg font-semibold transition-colors cursor-pointer"
                        style={{
                            backgroundColor: colors.blueGray,
                            color: colors.offWhite,
                        }}
                        onMouseEnter={(e) =>
                            (e.currentTarget.style.backgroundColor = "#3f4f5b")
                        }
                        onMouseLeave={(e) =>
                            (e.currentTarget.style.backgroundColor =
                                colors.blueGray)
                        }
                        onClick={() =>
                            (window.location.href = "/home/buyerView")
                        }
                    >
                        Buyer
                    </button>
                </div>
            </div>
        </div>
    );
}
