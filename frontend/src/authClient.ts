const API_URL = "https://localhost:3333/api";


/**
 * Logout the user
 */
export async function logout() {
    try {
        await fetch(`${API_URL}/auth/logout`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
        });

    } catch (error: any) {
        console.error("Logout failed:", error.message || error);
    }
}


/* Get the information of the current user */
export async function getCurrentUserInfo() {
    const res = await fetch(`${API_URL}/me/myInfo`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
    });

    if (!res.ok) {
        console.error("Failed to fetch user info");
        return null;
    }

    return await res.json();
}