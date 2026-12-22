// AUTHENTICATION SYSTEM
// =====================================

const AUTH_TOKEN_KEY = "numberBattleToken";

let currentUser = null;

function getCurrentUser() {
    return currentUser;
}

function isLoggedIn() {
    return currentUser !== null;
}

async function registerUser(username, email, password) {
    const data = await API.post("/api/auth/register", {
        username,
        email,
        password
    });

    localStorage.setItem(AUTH_TOKEN_KEY, data.token);
    currentUser = data.user;

    return currentUser;
}

async function loginUser(email, password) {
    const data = await API.post("/api/auth/login", {
        email,
        password
    });

    localStorage.setItem(AUTH_TOKEN_KEY, data.token);
    currentUser = data.user;

    return currentUser;
}

async function restoreAuthSession() {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);

    if (!token) {
        currentUser = null;
        return null;
    }

    try {
        const data = await API.get("/api/auth/me");
        currentUser = data.user;
        return currentUser;
    } catch (error) {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        currentUser = null;
        return null;
    }
}

function logoutUser() {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    currentUser = null;
}
