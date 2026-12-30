const musicSearch = document.querySelector("#musicSearch")
const musicSearchBtn = document.querySelector("#musicSearchBtn")
const musicError = document.querySelector("#MusicError")
const trackResults = document.querySelector("#trackResults")

// Load music from the selected artist
async function loadLibrary(artist) {

    trackResults.textContent = ""
    musicError.textContent = ""

    // Validate artist name
    if (typeof artist !== "string" || artist.trim() === "") {
        musicError.textContent = "Please enter an artist name"
        return
    }

    musicError.textContent = "Loading music..."

    try {
        const response = await fetch(
            "/M01087823/tracks?artist=" + encodeURIComponent(artist.trim())
        )

        const data = await response.json()

        if (!response.ok) {
            musicError.textContent = data.message
            return
        }

        if (data.tracks.length === 0) {
            musicError.textContent = "No tracks found"
            return
        }

        musicError.textContent = ""

        // Generate track cards
        data.tracks.forEach(track => {

            const card = document.createElement("div")
            card.className = "track_card"

            // Album artwork
            const artwork = document.createElement("img")
            artwork.src = track.artworkUrl100
            artwork.alt = track.trackName

            // Song name
            const trackName = document.createElement("h3")
            trackName.textContent = track.trackName

            // Artist name
            const artistName = document.createElement("p")
            artistName.textContent = track.artistName

            card.appendChild(artwork)
            card.appendChild(trackName)
            card.appendChild(artistName)

            // Audio preview
            if (track.previewUrl) {
                const audio = document.createElement("audio")
                audio.src = track.previewUrl
                audio.controls = true
                audio.preload = "none"

                card.appendChild(audio)
            } else {
                const unavailable = document.createElement("p")
                unavailable.textContent = "Preview unavailable"
                card.appendChild(unavailable)
            }

            // Link to the original song
            if (track.trackViewUrl) {
                const link = document.createElement("a")
                link.href = track.trackViewUrl
                link.textContent = "View on iTunes"
                link.target = "_blank"
                link.rel = "noopener noreferrer"

                card.appendChild(link)
            }

            trackResults.appendChild(card)
        })

    } catch (error) {
        musicError.textContent = "Unable to load music"
    }
}

// Search for music
musicSearchBtn.addEventListener("click", function (event) {
    event.preventDefault()

    const artist = musicSearch.value.trim()
    loadLibrary(artist)
})

const trackTitle = document.querySelector("#trackTitle")
const audioInput = document.querySelector("#audioInput")
const publishBtn = document.querySelector("#publishTrackBtn")
const UploadMusicStatus = document.querySelector("#UploadMusicStatus")
const publishedTracks = document.querySelector("#publishedTracks")

// Publish a new track
publishBtn.addEventListener("click", async function (event) {
    event.preventDefault()

    const title = trackTitle.value.trim()
    const audioFile = audioInput.files[0]
    UploadMusicStatus.textContent = ""

    // Check the title
    if (title === "") {
        UploadMusicStatus.textContent = "Please enter a title"
        return
    }

    // Check if an audio file is selected
    if (!audioFile) {
        UploadMusicStatus.textContent = "Please select an audio file"
        return
    }

    try {
        // Prepare the title and audio file
        const formData = new FormData()
        formData.append("title", title)
        formData.append("audioFile", audioFile)

        const response = await fetch("/M01087823/publishtrack", {
            method: "POST",
            body: formData
        })

        const data = await response.json()

        if (!response.ok) {
            UploadMusicStatus.textContent = data.message
            return
        }

        UploadMusicStatus.textContent = data.message

        // Clear the inputs
        trackTitle.value = ""
        audioInput.value = ""

        // Refresh the published tracks
        loadPublishedTracks()

    } catch {
        UploadMusicStatus.textContent = "Unable to publish track"
    }
})

// Display published tracks on the page
async function loadPublishedTracks() {

    

    try {
        // Retrieve published tracks from the server
        const response = await fetch("/M01087823/publishedtracks", {
            method: "GET"
        })

        const data = await response.json()
        publishedTracks.textContent = ""

        if (!response.ok) {
            publishedTracks.textContent = data.message
            return
        }

        if (data.tracks.length === 0) {
            publishedTracks.textContent = "No published tracks yet"
            return
        }

        // Create cards for published tracks
        data.tracks.forEach(track => {

            const card = document.createElement("div")
            card.className = "track_card"

            // Track title
            const title = document.createElement("h3")
            title.textContent = track.title

            // Name of the user who published the track
            const artist = document.createElement("p")
            artist.textContent = track.username

            // Create an audio player
            const audio = document.createElement("audio")
            audio.src = "/audio/" + encodeURIComponent(track.filename)
            audio.controls = true
            audio.preload = "none"

            // Add elements to the card
            card.appendChild(title)
            card.appendChild(artist)
            card.appendChild(audio)

            // Display the card
            publishedTracks.appendChild(card)
        })

    } catch {
        publishedTracks.textContent = "Unable to load published tracks"
    }
}



