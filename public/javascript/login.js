
// Get login elements
const login_button = document.querySelector("#login");
const submit_login_button = document.querySelector("#submitLogin");
const login_link = document.querySelector("#switchToLogin");

function showLogin() {
    showView("login")
}

// Check login inputs
function validateLogin(event) {

    if (event) event.preventDefault();

    const usernameInput = document.querySelector("#LoginUsernameInput");
    const passwordInput = document.querySelector("#LoginPassWordInput");

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    // Clear old messages
    document.querySelector("#LoginUsernameError").textContent = "";
    document.querySelector("#LoginPasswordError").textContent = "";
    document.querySelector("#loginFailure").textContent = "";
    document.querySelector("#loginPara").textContent = "";

    let hasError = false;

    if (username === "") {
        document.querySelector("#LoginUsernameError").textContent = "Missing username";
        hasError = true;
    }

    if (password === "") {
        document.querySelector("#LoginPasswordError").textContent = "Missing password";
        hasError = true;
    }

    // Stop if any input is missing
    if (hasError) return;

    authenticateUser();
}

// Send login details to the server
async function authenticateUser() {
    const loginObj = {}

    const usernameInput = document.querySelector("#LoginUsernameInput");
    const passwordInput = document.querySelector("#LoginPassWordInput");

    loginObj.username = usernameInput.value.trim();
    loginObj.password = passwordInput.value

    try {
        const response = await fetch("/M01087823/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            // Turn the login object into JSON
            body: JSON.stringify(loginObj)
        });

        const data = await response.json();

        // Check login result
        if (response.ok) {
            document.querySelector("#loginPara").textContent = data.message
            document.getElementById("LoginPassWordInput").value = "";
            await checkSession()
            showView("home")
        } else {
            document.querySelector("#loginFailure").textContent = data.message
        }
    } catch (error) {
        document.querySelector("#loginFailure").textContent = "Unable to login. Please try again.";
    }
}

// Login buttons and link
login_button.addEventListener("click", function (event) {
    event.preventDefault();
    showLogin();
});

submit_login_button.addEventListener("click", function (event) {
    event.preventDefault();
    validateLogin(event);
});

login_link.addEventListener("click", function (event) {
    event.preventDefault();
    showLogin();
});

// Check if the user is logged in
async function checkSession() {
    try {
        const response = await fetch("/M01087823/login", {
            method: "GET"
        })

        if (response.ok === false) {
            throw new Error("Session check failed")
        }

        const data = await response.json()
        // Save the login status from the server
        isLoggedIn = data.loggedIn
        const accountSection = document.querySelector(".account_section")
        const currentUsername = document.querySelector("#currentUsername")

        // Update the navbar
        if (data.loggedIn === true) {
            currentUsername.textContent = data.username
            accountSection.hidden = false

            document.querySelector("#login").hidden = true
            document.querySelector("#register").hidden = true
        } else {
            currentUsername.textContent = ""
            accountSection.hidden = true

            document.querySelector("#login").hidden = false
            document.querySelector("#register").hidden = false
        }
    } catch (error) {
        isLoggedIn = false
        document.querySelector(".account_section").hidden = true
        document.querySelector("#currentUsername").textContent = ""
        document.querySelector("#login").hidden = false
        document.querySelector("#register").hidden = false

        showView("login")
        document.querySelector("#loginFailure").textContent = "Unable to check session. Please try again."
    }
}

// Log out the user
async function logoutUser() {
    try {
        const response = await fetch("/M01087823/login", {
            method: "DELETE"
        })

        const data = await response.json()

        if (response.ok) {
            await checkSession()
            showView("login")
        } else {
            console.error(data.message)
        }
    } catch (error) {
        console.error("Unable to log out")
    }
}

document.querySelector("#logout").addEventListener("click", logoutUser)

// Check the session when the website loads
document.addEventListener("DOMContentLoaded", async function () {
    await checkSession()
    showView("home")
})
