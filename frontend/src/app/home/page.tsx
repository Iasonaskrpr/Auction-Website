"use client";

export default function Home() {
    /* CONNECT WITH BACKEND  */
    const username = "<USERNAME>";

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
            className="flex items-center justify-center h-screen w-screen"
            style={{ backgroundColor: colors.offWhite }}
        >
            <div
                className="flex flex-col items-center justify-center p-10 rounded-2xl shadow-xl"
                style={{ backgroundColor: colors.tanLight }}
            >
                <h1
                    className="text-3xl font-bold mb-6"
                    style={{ color: colors.dark }}
                >
                    Welcome, {username}!
                </h1>

                <p
                    className="mb-8 text-center text-lg"
                    style={{ color: colors.oliveDark }}
                >
                    Please choose the role you want to proceed with:
                </p>

                <div className="flex gap-6">
                    <button
                        className="px-6 py-3 rounded-lg font-semibold transition-colors cursor-pointer"
                        style={{
                            backgroundColor: colors.oliveLight,
                            color: colors.offWhite,
                        }}
                        onMouseEnter={
                            (e) =>
                                (e.currentTarget.style.backgroundColor =
                                    "#667f59") // darker olive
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
                        className="px-6 py-3 rounded-lg font-semibold transition-colors cursor-pointer"
                        style={{
                            backgroundColor: colors.blueGray,
                            color: colors.offWhite,
                        }}
                        onMouseEnter={
                            (e) =>
                                (e.currentTarget.style.backgroundColor =
                                    "#3f4f5b") // darker blueGray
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
