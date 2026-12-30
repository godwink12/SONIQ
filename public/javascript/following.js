// Get following elements
const followingResults = document.querySelector(".following_results")
const followingCount = document.querySelector("#followingCount")
const followingError = document.querySelector("#FollowingError")

// Load followed artists
async function loadFollowing() {

    // Clear the old results before loading again
    followingResults.textContent = ""
    followingError.textContent = ""
    followingCount.textContent = ""

    try {
        const response = await fetch("/M01087823/follow")
        const data = await response.json()

        if (response.ok === false) {
            followingError.textContent = data.message
            return
        }

        followingCount.textContent = "Following: " + data.artists.length

        if (data.artists.length === 0) {
            followingResults.textContent = "You are not following any artists yet."
            return
        }

        // Create artist cards
        data.artists.forEach(artist => {

            const card = document.createElement("div")
            card.className = "artist_card"

            const name = document.createElement("h3")
            name.textContent = artist.username

            const btn = document.createElement("button")
            btn.className = "follow_btn"
            btn.type = "button"
            btn.textContent = "Unfollow"

            card.appendChild(name)
            card.appendChild(btn)

            // Unfollow an artist
            btn.addEventListener("click", async function () {

                // Stop extra clicks while the request is running
                btn.disabled = true
                followingError.textContent = ""

                try {
                    const response = await fetch("/M01087823/follow", {
                        method: "DELETE",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            targetId: artist._id
                        })
                    })

                    const data = await response.json()

                    if (response.ok) {
                        // Refresh the list after unfollowing
                        await loadFollowing()
                    } else {
                        followingError.textContent = data.message
                    }

                } catch (error) {
                    followingError.textContent = "Unable to unfollow artist. Please try again."
                } finally {
                    btn.disabled = false
                }
            })

            followingResults.appendChild(card)
        })

    } catch (error) {
        followingError.textContent = "Unable to load followed artists. Please try again."
    }
}
