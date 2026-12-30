// Start with the user logged out
let isLoggedIn = false

// Switch between pages
function showView(viewName) {

    // Check if the user is logged in
    if (isLoggedIn === false && viewName !== "login" && viewName !== "registration") {
        viewName = "login"
    }

    const home = document.querySelector(".main_home");
    const login = document.querySelector(".main_login");
    const registration = document.querySelector(".main_registration");
    const discover = document.querySelector(".main_discover");
    const followingView = document.querySelector(".main_following");
    const profileView = document.querySelector(".main_profile");
    const library = document.querySelector(".main_library");
    const navLinks = document.querySelectorAll(".navbar ul li a")

    // Hide all pages
    home.style.display = "none";
    login.style.display = "none";
    registration.style.display = "none";
    discover.style.display = "none";
    followingView.style.display = "none";
    library.style.display = "none";
    profileView.style.display = "none";

    // Remove the highlight from all navigation links
    navLinks.forEach(function (link) {
        link.classList.remove("active")
    })

    // Show the selected page
    if (viewName === "home") {
        home.style.display = "flex"
        hlink.classList.add("active")
        loadFeed()
        loadSuggestedArtists()

    } else if (viewName === "login") {
        login.style.display = "flex"

    } else if (viewName === "registration") {
        registration.style.display = "flex"

    } else if (viewName === "discover") {
        discover.style.display = "flex"
        dlink.classList.add("active")

    } else if (viewName === "following") {
        followingView.style.display = "flex"
        flink.classList.add("active")
        loadFollowing()

    } else if (viewName === "library") {
        library.style.display = "flex"
        Llink.classList.add("active")
        loadPublishedTracks()
    } else if (viewName === "profile") {
        profileView.style.display = "flex"
        loadProfile()
    }
}

// Home link
const hlink = document.querySelector("#home a")

hlink.addEventListener("click", function (event) {
    // Stop the link from opening a new page
    event.preventDefault();
    showView("home");
})

// Discover link
const dlink = document.querySelector("#discover a")

dlink.addEventListener("click", function (event) {
    event.preventDefault();
    showView("discover")
})

// Following link
const flink = document.querySelector("#following a")

flink.addEventListener("click", function (event) {
    event.preventDefault()
    showView("following")
})

// library

const Llink = document.querySelector("#library a")

Llink.addEventListener("click", function (event) {
    event.preventDefault()
    showView("library")
    loadPublishedTracks()
})



// Open profile
document.querySelector("#currentUsername").addEventListener("click", function () {
    showView("profile")
})