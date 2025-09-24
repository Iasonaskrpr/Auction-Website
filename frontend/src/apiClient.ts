const API_URL = "https://localhost:3333/api";

/**
 * Generic fetch wrapper that handles access token refresh
 */
export async function fetchWithAuth(
    endpoint: string,
    options: RequestInit = {}
) {
    let res = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {}),
        },
    });

    if (res.status === 401) {
        // Try refreshing the access token
        const refreshRes = await fetch(`${API_URL}/auth/refresh`, {
            method: "POST",
            credentials: "include",
        });

        if (!refreshRes.ok) {
            // Refresh failed → redirect or handle unauthenticated
            throw new Error("User is not authenticated");
        }

        // Retry original request
        res = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                ...(options.headers || {}),
            },
        });
    }

    if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
    }

    return res.json();
}

/* --------------------------------- ME API CALLS ---------------------------------*/

/* Get current user info */
export async function getCurrentUserInfo() {
    return fetchWithAuth("/me/myInfo");
}


/* --------------------------------- AUTH API CALLS ---------------------------------*/


/* Logout */
export async function logout() {
    return fetchWithAuth("/auth/logout", { method: "POST" });
}

/* Password reset */
export async function resetPassword(identifier: string, password: string) {
    return fetchWithAuth("/auth/local/forgot", {
        method: "PATCH",
        body: JSON.stringify({ identifier, password }),
    });
}

/* --------------------------------- ADMIN API CALLS ---------------------------------*/

/* Get all users */
export async function getUsers() {
    return fetchWithAuth("/admin/users");
}

/* Get all unverified users */
export async function getUnverifiedUsers() {
    return fetchWithAuth("/admin/getUnverifiedUsers");
}

/* Approve specific users */
export async function approveUser(usernames: string[]) {
    return fetchWithAuth("/admin/approveUser", {
        method: "PATCH",
        body: JSON.stringify({ users: usernames }),
    });
}

/* Approve all unverified users */
export async function approveAllUsers() {
    return fetchWithAuth("/admin/approveAll", { method: "PATCH" });
}

/* Delete users */
export async function deleteUsers(usernames: string[]) {
    return fetchWithAuth("/admin/delete", {
        method: "DELETE",
        body: JSON.stringify({ users: usernames }),
    });
}

/* Edit user details */
export async function editUser(user: any) {
    return fetchWithAuth("/admin/editUser", {
        method: "PATCH",
        body: JSON.stringify(user),
    });
}

/* Download auction data by auction ID */
export async function downloadAuction(auctionId: string) {
    return fetchWithAuth(`/admin/downloadAuction?id=${auctionId}`);
}

/* Edit user */

type EditUser = {
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  middleName?: string;
  country?: string;
  phone?: string;
  afm?: string;
  address?: string;
  postcode?: string;
};

/** Edit current user */
export async function editCurrentUser(user: EditUser) {
  return fetchWithAuth("/admin/editUser", {
    method: "PATCH",
    body: JSON.stringify(user),
  });
}

/* Get user Information */
export async function getUserInformation(identifier: string) {
  return fetchWithAuth(`/admin/users/${identifier}`);
}

/* Download xml */
export async function downloadXML() {
  return fetchWithAuth("/admin/downloadAuctions");
}