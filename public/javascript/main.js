// Get post elements
const textarea = document.querySelector("#postInput")
const submit_post_btn = document.querySelector("#submitPost")
const postContainer = document.querySelector(".post_container")
const askAiBtn = document.querySelector("#askAiBtn")
const aiAnswer = document.querySelector("#aiAnswer")
let serverResponse = document.querySelector("#ServerResponse");


// Load posts from followed artists
async function loadFeed() {

    // Clear old posts before loading the feed
    postContainer.textContent = ""

    try {
        const response = await fetch("/M01087823/feed")

        const data = await response.json()

        if (response.ok === false) {
            postContainer.textContent = data.message
            return
        }

        // Check if the feed is empty
        if (data.posts.length === 0) {
            postContainer.textContent = "No posts yet. Follow artists to personalise your feed."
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

            // Add username and date
            const username = document.createElement("h3")
            username.textContent = post.username

            const date = document.createElement("span")
            date.textContent = new Date(post.createdAt).toLocaleString()

            userInfo.appendChild(username)
            userInfo.appendChild(date)
            header.appendChild(userInfo)

            // Add post content
            const content = document.createElement("div")
            content.className = "post_content"

            const text = document.createElement("p")
            text.textContent = post.text

            content.appendChild(text)

            // Add uploaded image (change post.filename to whatever your API returns)
            if (post.filename) {
                const img = document.createElement("img")
                img.src = "/uploads/" + encodeURIComponent(post.filename)
                content.appendChild(img)
            }

            card.appendChild(header)
            card.appendChild(content)

            postContainer.appendChild(card)
        })

    } catch (error) {
        postContainer.textContent = "Unable to load your feed. Please try again."
    }
}

// Ai bot 
askAiBtn.addEventListener("click", async function (event) {
    event.preventDefault()
    const aiQst = document.querySelector("#aiQuestion").value.trim()

    // check if the question is empty
    if (aiQst === "") {
        document.querySelector("#aiAnswer").textContent = "Please enter a question"
        return
    }

    aiAnswer.textContent = "Thinking..."

    try {
        const response = await fetch("/M01087823/askai", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: aiQst
            })
        })

        const data = await response.json()

        if (response.ok) {
            aiAnswer.textContent = data.answer
        } else {
            aiAnswer.textContent = data.message
        }

    } catch (error) {
        aiAnswer.textContent = "Unable to connect to SONIQ AI"
    }
})

// Create a new post
submit_post_btn.addEventListener("click", async function (event) {

    // Stop the page from refreshing
    event.preventDefault()

    const text = textarea.value.trim()
    const fileInput = document.getElementById("DocInput")

    document.querySelector("#TextError").textContent = ""
    serverResponse.textContent = ""

    if (text === "") {
        document.querySelector("#TextError").textContent = "Empty Post"
        return
    }

    // Keep the filename empty if there is no image
    let filename = null

    try {

        // Upload an image if selected
        if (fileInput.files.length > 0) {
            filename = await uploadFileFetch()

            if (!filename) {
                return
            }
        }

        // Put the post details into one object
        const postObj = {
            text: text,
            filename: filename
        }

        const response = await fetch("/M01087823/contents", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(postObj)
        })

        const result = await response.json()

        // Check if the post was saved
        if (response.ok) {
            textarea.value = ""
            fileInput.value = ""
            loadFeed()
        } else {
            document.querySelector("#TextError").textContent = result.message
        }

    } catch (error) {
        document.querySelector("#TextError").textContent =
            "Unable to create post. Please try again."
    }
})

// Upload image
async function uploadFileFetch() {

    serverResponse.textContent = ""

    // Get the selected file
    let fileArray = document.getElementById("DocInput").files

    if (fileArray.length !== 1) {
        serverResponse.textContent = "Please select file to upload."
        return null
    }

    // Put the file inside FormData
    const formData = new FormData()
    formData.append('myFile', fileArray[0])

    // Upload the file
    let response = await fetch('/M01087823/uploads', {
        method: 'POST',
        body: formData
    })

    let resInfo = await response.json()

    // Check if the upload succeeded
    if (!response.ok || !resInfo.upload) {
        serverResponse.textContent = resInfo.error
        return null
    }

    // Display the uploaded image
    const img = document.createElement("img")
    img.width = 100
    img.src = resInfo.serverPath

    serverResponse.appendChild(img)

    // Send the saved filename back to the post function
    return resInfo.filename
}

async function loadSuggestedArtists() {
    const suggestedArtists = document.querySelector("#suggestedArtists")

    let response = await fetch("/M01087823/suggestedartists")

    let data = await response.json()

    if (!response.ok) {
        suggestedArtists.textContent = "Failed to load artists"
        return
    }

    suggestedArtists.innerHTML = " "

    data.artists.forEach(artist => {

        const card = document.createElement("div")
        card.className = "artist_card"

        // artist name 
        const artistName = document.createElement('h3')
        artistName.textContent = artist.name

        // artist country 
        const artistCountry = document.createElement('p')
        artistCountry.textContent = artist.country ?? "Unknown"

        //artist type
        const artistType = document.createElement('p')
        artistType.textContent = artist.type ?? "Unknown"

        // 
        card.addEventListener("click", function () {
            showView("library")
            musicSearch.value = artist.name
            loadLibrary(artist.name)
        })


        card.appendChild(artistName)
        card.appendChild(artistCountry)
        card.appendChild(artistType)
        suggestedArtists.appendChild(card)


    })

}