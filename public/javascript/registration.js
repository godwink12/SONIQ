// Patterns for checking the email and password
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

const register_button = document.querySelector("#register");

function showRegistration() {
    showView("registration")
}

// Check registration inputs
function validateRegistration() {
    const usernameInput = document.querySelector("#UsernameInput");
    const passwordInput = document.querySelector("#PasswordInput");
    const emailInput = document.querySelector("#EmailInput");
    const box = document.querySelector("#terms");

    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    const email = emailInput.value.trim();
    const checkbox = box.checked;

    // Clear old messages
    document.querySelector("#UsernameError").textContent = "";
    document.querySelector("#PasswordError").textContent = "";
    document.querySelector("#EmailError").textContent = "";
    document.querySelector("#TermsError").textContent = "";
    document.querySelector("#Result").textContent = "";
    document.querySelector("#ResultError").textContent = "";

    // Keep track of any input errors
    let hasError = false;

    // Check user details
    if (username === "") {
        document.querySelector("#UsernameError").textContent = "Missing username";
        hasError = true;
    }

    if (password === "") {
        document.querySelector("#PasswordError").textContent = "Missing password";
        hasError = true;
    } else if (!strongPasswordRegex.test(password)) {
        document.querySelector("#PasswordError").textContent = "Password is too weak";
        hasError = true;
    }

    if (email === "") {
        document.querySelector("#EmailError").textContent = "Missing email";
        hasError = true;
    } else if (!emailRegex.test(email)) {
        document.querySelector("#EmailError").textContent = "Invalid email";
        hasError = true;
    }

    // Check terms and conditions
    if (checkbox === false) {
        document.querySelector("#TermsError").textContent = "Please accept the terms and conditions";
        hasError = true;
    }

    // Do not send the form if there is an error
    if (hasError) return;

    storeUser();
}

// Send user details to the server
async function storeUser() {
    const usrObj = {};

    usrObj.username = document.getElementById("UsernameInput").value.trim();
    usrObj.email = document.getElementById("EmailInput").value.trim();
    usrObj.password = document.getElementById("PasswordInput").value;

    try {
        const response = await fetch("/M01087823/users", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            // Turn the user details into JSON
            body: JSON.stringify(usrObj)
        });

        const data = await response.json();

        // Show registration result
        if (response.ok) {
            document.querySelector("#Result").textContent = data.message;
            document.getElementById("PasswordInput").value = "";
        } else {
            document.querySelector("#ResultError").textContent = data.message;
        }

    } catch (error) {
        document.querySelector("#ResultError").textContent = "Unable to register. Please try again.";
    }
}

// Registration page button
register_button.addEventListener("click", function (event) {
    event.preventDefault();
    showRegistration();
});

// Register account
const create_account_button = document.querySelector("#createAccount");

create_account_button.addEventListener("click", function (event) {
    event.preventDefault();
    validateRegistration();
});

// Sign up link
const signup_link = document.querySelector("#switchToRegister");

signup_link.addEventListener("click", function (event) {
    event.preventDefault();
    showRegistration();
});
