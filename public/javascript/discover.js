// Get search elements
const artist_btn = document.querySelector("#filterArtists");
const posts_btn = document.querySelector("#filterPosts");
const searchInput = document.querySelector("#searchInput");
const search_btn = document.querySelector("#searchBtn");

// Search for artists by default
let selected_cat = "artists";

// Switch search category
posts_btn.addEventListener("click", function () {
    selected_cat = "posts"
    posts_btn.classList.add("active");
    artist_btn.classList.remove("active")
})

artist_btn.addEventListener("click", function () {
    selected_cat = "artists"
    artist_btn.classList.add("active");
    posts_btn.classList.remove("active")
})

// Handle search
search_btn.addEventListener("click", async function (event) {
    event.preventDefault();
    const search = searchInput.value.trim();

    document.querySelector("#SearchError").textContent = "";

    if (search === "") {
        document.querySelector("#SearchError").textContent = "Please enter a search query"
        return
    }

    try {
        // Search for artists
        if (selected_cat === "artists") {
            // Make the search text safe to use in the URL
            const response = await fetch("/M01087823/users?q=" + encodeURIComponent(search))

            if (response.ok === false) {
                throw new Error("Search failed")
            }

            const data = await response.json()

            const results = document.querySelector(".search_results")
            results.textContent = ""

            if (data.users.length === 0) {
                results.textContent = "No artists found"
                return
            }

            // Get followed artists
            const followResponse = await fetch("/M01087823/follow")

            if (followResponse.ok === false) {
                throw new Error("Unable to retrieve following list")
            }

            const followData = await followResponse.json()
            const following = followData.following

            // Create artist cards
            data.users.forEach(user => {

                const card = document.createElement("div")
                card.className = "artist_card"

                const name = document.createElement("h3")
                name.textContent = user.username
                card.appendChild(name)

                const btn = document.createElement("button")
                btn.className = "follow_btn"
                btn.type = "button"

                // Check if the artist is already followed
                btn.textContent = following.includes(user._id) ? "Following" : "Follow"

                // Keep the artist ID on the button
                btn.dataset.userId = user._id
                card.appendChild(btn)

                // Follow or unfollow an artist
                btn.addEventListener("click", async function () {
                    const targetId = btn.dataset.userId
                    const isFollowing = (btn.textContent.trim() === "Following")

                    const method = isFollowing ? "DELETE" : "POST"

                    document.querySelector("#SearchError").textContent = ""
                    // Stop the button from being clicked twice
                    btn.disabled = true

                    try {
                        const response = await fetch("/M01087823/follow", {
                            method: method,
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                targetId
                            })
                        })

                        const data = await response.json()

                        if (response.ok) {
                            btn.textContent = isFollowing ? "Follow" : "Following"
                        } else {
                            document.querySelector("#SearchError").textContent = data.message
                        }

                    } catch (error) {
                        document.querySelector("#SearchError").textContent = "Unable to update following status. Please try again."
                    } finally {
                        btn.disabled = false
                    }
                })

                results.appendChild(card)
            })

        } else if (selected_cat === "posts") {

            // Search for posts
            const response = await fetch("/M01087823/contents?q=" + encodeURIComponent(search))

            if (response.ok === false) {
                throw new Error("Search failed")
            }

            const data = await response.json()

            const result = document.querySelector(".search_results")
            result.textContent = ""

            if (data.posts.length === 0) {
                result.textContent = "No posts found"
                return
            }

            // Create post cards
            data.posts.forEach(post => {
                const post_card = document.createElement("div")
                post_card.className = "post_card"

                const text = document.createElement("p")
                text.textContent = post.text

                post_card.appendChild(text)
                result.appendChild(post_card)
            })
        }

    } catch (error) {
        document.querySelector("#SearchError").textContent = "Unable to search. Please try again."
    }
})
