// AUTHENTICATION USER INTERFACE
// =====================================

const authForm = document.getElementById("authForm");
const authUsername = document.getElementById("authUsername");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");

const authMessage = document.getElementById("authMessage");
const authSubmit = document.getElementById("authSubmit");
const registerUsernameGroup = document.getElementById("registerUsernameGroup");

const logoutButton = document.getElementById("logoutButton");
const authTabs = document.querySelectorAll("[data-auth-tab]");

let activeAuthMode = "login";

// Switch between Login and Register
function setAuthMode(mode) {
    activeAuthMode = mode;

    authTabs.forEach(tab => {
        tab.classList.toggle("active", tab.dataset.authTab === mode);
    });

    const isRegister = mode === "register";

    registerUsernameGroup.hidden = !isRegister;
    authUsername.required = isRegister;

    authPassword.autocomplete = isRegister
        ? "new-password"
        : "current-password";

    authSubmit.textContent = isRegister
        ? "CREATE ACCOUNT →"
        : "LOGIN →";

    authMessage.textContent = "";
}

// Tab click events
authTabs.forEach(tab => {
    tab.addEventListener("click", () => {
        setAuthMode(tab.dataset.authTab);
    });
});

// Login or register
authForm.addEventListener("submit", async event => {
    event.preventDefault();

    authMessage.textContent = "";
    authSubmit.disabled = true;
    authSubmit.textContent = "PLEASE WAIT...";

    try {
        if (activeAuthMode === "register") {
            await registerUser(
                authUsername.value.trim(),
                authEmail.value.trim(),
                authPassword.value
            );
        } else {
            await loginUser(
                authEmail.value.trim(),
                authPassword.value
            );
        }

        authForm.reset();
        setAuthMode("login");

        refreshPlayerProfile();
        closeProfileEditor();
        refreshAccountRecords();

    } catch (error) {
        authMessage.textContent = error.message;
    } finally {
        authSubmit.disabled = false;

        authSubmit.textContent = activeAuthMode === "register"
            ? "CREATE ACCOUNT →"
            : "LOGIN →";
    }
});

// Logout
logoutButton.addEventListener("click", () => {
    logoutUser();
    refreshPlayerProfile();
    refreshAccountRecords();
});

// Restore login after page refresh
async function initializeAuthentication() {
    await restoreAuthSession();
    refreshPlayerProfile();
    refreshAccountRecords();
}

// Default tab
setAuthMode("login");

// Initialize authentication
initializeAuthentication();
