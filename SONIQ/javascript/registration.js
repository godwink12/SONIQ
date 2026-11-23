const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;


function processInput() {
    const usernameInput = document.querySelector("#UsernameInput");
    const passwordInput = document.querySelector('#PasswordInput');
    const emailInput = document.querySelector('#EmailInput');
    const confirmedPasswordInput = document.querySelector('#ConfirmPasswordInput')

    const username = usernameInput.value;
    const password = passwordInput.value;
    const email = emailInput.value;

    // Reset all error spans first
    document.querySelector("#UsernameError").textContent = "";
    document.querySelector("#PasswordError").textContent = "";
    document.querySelector("#EmailError").textContent = "";

    let hasError = false;

    if (username === "") {
        document.querySelector("#UsernameError").textContent = "Missing username";
        hasError = true;
    }
    if (password === "") {
        document.querySelector("#PasswordError").textContent = "Missing password";
        hasError = true;
    }
    if (email === "") {
        document.querySelector("#EmailError").textContent = "Missing email";
        hasError = true;
    }

    if (hasError) return;

    storeUser();
}

function storeUser() {

    var usrObj = {};
    usrObj.username = document.getElementById("UserNameInput").value
    usrObj.password = document.getElementById("PassWordInput").value;
    usrObj.email = document.getElementById("EmailInput").value;

    // check if username already exists
    if (localStorage.getItem(usrObj.username) !== null) {
        document.getElementById("Result").innerHTML = "<b>Username already exists!!!</b>";

        return;
    }

    // store user
    localStorage[usrObj.username] = JSON.stringify(usrObj);

     // inform user of result
    document.getElementById("Result").innerHTML = "<b>Registration successful.</b>";

}