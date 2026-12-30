const profilePosts = document.querySelector(".profile_posts")
const profileError = document.querySelector("#ProfileError")

// Load user profile
async function loadProfile() {

    profilePosts.textContent = ""
    profileError.textContent = ""

    try {
        const response = await fetch("/M01087823/profile")
        const data = await response.json()

        if (response.ok === false) {
            profileError.textContent = data.message
            return
        }

        // Display profile details
        document.querySelector("#profileUsername").textContent = data.username
        // Show the first letter of the username in uppercase
        document.querySelector("#profileInitial").textContent = data.username.charAt(0).toUpperCase()

        document.querySelector("#profilePostCount").textContent = data.postCount
        document.querySelector("#profileFollowers").textContent = data.followerCount
        document.querySelector("#profileFollowing").textContent = data.followingCount

        // Show a message if the user has no posts
        if (data.posts.length === 0) {
            profilePosts.textContent = "You haven't created any posts yet."
            return
        }

        // Create post cards
        data.posts.forEach(post => {

            const card = document.createElement("div")
            card.className = "post_card"

            const header = document.createElement("div")
            header.className = "post_header"

            const userInfo = document.createElement("div")
            userInfo.className = "post_user_info"

            const username = document.createElement("h3")
            username.textContent = data.username

            const date = document.createElement("span")
            date.textContent = new Date(post.createdAt).toLocaleString()

            userInfo.appendChild(username)
            userInfo.appendChild(date)
            header.appendChild(userInfo)

            const content = document.createElement("div")
            content.className = "post_content"

            const text = document.createElement("p")
            text.textContent = post.text

            content.appendChild(text)

            card.appendChild(header)
            card.appendChild(content)

            profilePosts.appendChild(card)
        })

    } catch (error) {
        profileError.textContent = "Unable to load profile. Please try again."
    }
}
