import dotenv from 'dotenv'
import express, {
    request,
    response
} from 'express'
import session from 'express-session'
import {
    MongoClient,
    ObjectId
} from 'mongodb'
import fileupload from 'express-fileupload'
import {
    v4 as uuidv4
} from 'uuid';
// import OpenAI from "openai";
import axios from 'axios'


dotenv.config()


// const user = new OpenAI({
//     apiKey: process.env.GROQ_API_KEY,
//     baseURL: "https://api.groq.com/openai/v1"
// });

// const model = "openai/gpt-oss-20b";

// const messages = [{
//         role: "system",
//         content: "You are a concise ops assistant."
//     },
//     {
//         role: "user",
//         content: "Summarise: 2 of 5 repos are over limit."
//     }
// ];

// async function main() {
//     const response = await user.chat.completions.create({
//         model,
//         messages
//     });

//     console.log(response.choices[0].message.content);
// }


// Connect to MongoDB
const client = new MongoClient("mongodb://localhost:27017")
await client.connect()
const db = client.db("soniq")
const usersCollection = db.collection("users")
const contentsCollection = db.collection("contents")
const followsCollection = db.collection("follows")
const trackCollection = db.collection("tracks")

// Express setup
const app = express()
const PORT = 8080

// Serve frontend files
app.use(express.static('public'));

// Allow JSON requests
app.use(express.json())

app.use(fileupload({
    limits: {
        fileSize: 50 * 1024 * 1024
    },
    abortOnLimit: true
}));

// Session setup
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}))

// Test endpoint
app.get("/M01087823/test", (request, response) => {

    response.json({
        "success": true,
        "message": "SONIQ API is working!"
    })
})

// User registration
app.post("/M01087823/users", async (request, response) => {

    const username = request.body?.username;
    const email = request.body?.email;
    const password = request.body?.password;

    // Check registration inputs
    if (!username || !email || !password) {
        return response.status(400).json({
            "success": false,
            "message": "Missing Fields"
        })
    }

    if (typeof username !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string") {
        return response.status(400).json({
            "success": false,
            "message": "Invalid data types"
        })
    }

    if (username.trim() === "") {
        return response.status(400).json({
            "success": false,
            "message": "Username cannot be blank"
        })
    }

    // Email and password rules
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

    if (!strongPasswordRegex.test(password)) {
        return response.status(400).json({
            "success": false,
            "message": "Password is too weak"
        })
    }

    if (!emailRegex.test(email)) {
        return response.status(400).json({
            "success": false,
            "message": "Invalid email"
        })
    }

    // Check for duplicate users
    const existingUser = await usersCollection.findOne({
        $or: [{
                username: username.trim()
            },
            {
                email: email.trim()
            }
        ]
    });

    if (existingUser) {
        return response.status(409).json({
            "success": false,
            "message": "Username or email already exists"
        });
    }


    const newUser = {
        "username": username.trim(),
        "email": email.trim(),
        "password": password,
        "createdAt": new Date()
    }

    // Save user in MongoDB
    const result = await usersCollection.insertOne(newUser)

    return response.status(201).json({
        "success": true,
        "message": "Registration data received"
    })
})

// Search for users
app.get("/M01087823/users", async (request, response) => {

    const search = request.query.q

    console.log(search)

    if (typeof search !== "string" || search.trim() === "") {
        return response.status(400).json({
            "success": false,
            "message": "Invalid search query"
        })
    }

    // Escape special characters
    const safeSearch = RegExp.escape(search.trim());

    // Find matching users
    const foundUsers = await usersCollection.find({
        username: {
            $regex: safeSearch,
            $options: "i"
        }
    }, {
        projection: {
            _id: 1,
            username: 1
        }
    }).toArray()

    return response.json({
        "success": true,
        "users": foundUsers
    })
})

// Check if the user is logged in
app.get("/M01087823/login", (request, response) => {

    if (request.session.userId) {
        return response.json({
            loggedIn: true,
            "username": request.session.username
        })
    } else {
        return response.json({
            loggedIn: false
        })
    }
})

// User login
app.post("/M01087823/login", async (request, response) => {

    const username = request.body?.username
    const password = request.body?.password

    // Check login inputs
    if (typeof username !== "string" ||
        typeof password !== "string" ||
        username.trim() === "" ||
        password === "") {
        return response.status(400).json({
            "success": false,
            "message": "Invalid login details"
        })
    }

    // Find the user
    const foundUser = await usersCollection.findOne({
        username: username.trim()
    })

    if (!foundUser) {
        return response.status(401).json({
            "success": false,
            "message": "Invalid username or password"
        })
    }



    if (password !== foundUser.password) {
        return response.status(401).json({
            "success": false,
            "message": "Invalid username or password"
        })
    }

    // Create a login session
    request.session.regenerate(function (error) {
        if (error) {
            return response.status(500).json({
                "success": false,
                "message": "unable to create session"
            })
        }

        request.session.userId = foundUser._id.toString()
        request.session.username = foundUser.username

        request.session.save(function (error) {
            if (error) {
                return response.status(500).json({
                    "success": false,
                    "message": "Unable to save session"
                })
            } else {
                return response.status(200).json({
                    "success": true,
                    "message": "Login successful"
                })
            }
        })
    })
})

// User logout
app.delete('/M01087823/login', (request, response) => {

    request.session.destroy(function (error) {
        if (error) {
            return response.status(500).json({
                "success": false,
                "message": "Unable to log out"
            })
        }

        response.clearCookie("connect.sid")

        return response.status(200).json({
            "success": true,
            "message": "Logout successful"
        })
    })
})


// Create a post
app.post('/M01087823/contents', async (request, response) => {

    if (!request.session.userId) {
        return response.status(401).json({
            success: false,
            message: "You must be logged in to create a post"
        })
    }

    const text = request.body?.text
    const filename = request.body?.filename

    if (typeof text !== "string" || text.trim() === "") {
        return response.status(400).json({
            success: false,
            message: "Post cannot be empty"
        })
    }

    const newPost = {
        userId: request.session.userId,
        text: text.trim(),
        filename: filename || null,
        createdAt: new Date()
    }

    const result = await contentsCollection.insertOne(newPost)

    return response.status(201).json({
        success: true,
        message: "Post created successfully"
    })
})

// Upload an image
app.post('/M01087823/uploads', (request, response) => {

    if (!request.session.userId) {
        return response.status(401).json({
            upload: false,
            error: "You must be logged in"
        })
    }

    // Check if a file has been submitted
    if (!request.files || Object.keys(request.files).length === 0) {
        return response.status(400).json({
            upload: false,
            error: "Files missing"
        })
    }

    let myFile = request.files.myFile

    if (!myFile || Array.isArray(myFile)) {
        return response.status(400).json({
            upload: false,
            error: "Please select one image"
        })
    }

    // Make a unique filename
    let newFileName = uuidv4() + "-" + myFile.name

    // Check the file extension
    const extensionAllowed = ['.jpg', '.jpeg', '.png']

    const fileExtension = myFile.name.substring(
        myFile.name.lastIndexOf('.')
    ).toLowerCase()

    if (!extensionAllowed.includes(fileExtension)) {
        return response.status(400).json({
            upload: false,
            error: "File extension not allowed"
        })
    }

    // Save the file
    myFile.mv('./public/uploads/' + newFileName, (err) => {

        if (err) {
            return response.status(500).json({
                filename: myFile.name,
                upload: false,
                error: JSON.stringify(err)
            })
        }

        // Send confirmation to the client
        response.json({
            filename: newFileName,
            upload: true,
            serverPath: '/uploads/' + encodeURIComponent(newFileName)
        })
    })
})


// Search posts
app.get("/M01087823/contents", async (request, response) => {
    if (!request.session.userId) {
        return response.status(401).json({
            "search": request.query.q,
            "success": false,
            "message": "You must be logged in to search posts"
        })
    }

    const search = request.query.q

    if (typeof search !== "string" || search.trim() === "") {
        return response.status(400).json({
            "success": false,
            "message": "Invalid search query"
        })
    }

    // Escape search characters
    const safeSearch = RegExp.escape(search.trim())

    // Find matching posts
    const posts = await contentsCollection.find({
        text: {
            $regex: safeSearch,
            $options: "i"
        }
    }).toArray()

    return response.status(200).json({
        "success": true,
        "posts": posts
    })
})

// Follow an artist
app.post("/M01087823/follow", async (request, response) => {
    if (!request.session.userId) {
        return response.status(401).json({
            "success": false,
            "message": "You must be logged in to follow artists"
        })
    }

    const userId = request.session.userId
    const targetId = request.body?.targetId

    if (typeof targetId !== "string" || !ObjectId.isValid(targetId)) {
        return response.status(400).json({
            "success": false,
            "message": "Invalid artist ID"
        })
    }

    if (userId === targetId.toLowerCase()) {
        return response.status(400).json({
            "success": false,
            "message": "You cannot follow yourself"
        })
    }
    const targetUser = await usersCollection.findOne({
        _id: new ObjectId(targetId)
    })

    if (!targetUser) {
        return response.status(404).json({
            "success": false,
            "message": "Artist not found"
        })
    }
    // Add artist without duplicates
    const follow_c = await followsCollection.updateOne({
            userId
        }, {
            $addToSet: {
                following: targetId.toLowerCase()
            }
        },

        {
            upsert: true
        }
    )
    return response.status(200).json({
        "success": true,
        "message": "Artist followed successfully"
    })
})

// Unfollow an artist
app.delete("/M01087823/follow", async (request, response) => {

    if (!request.session.userId) {
        return response.status(401).json({
            "success": false,
            "message": "You must be logged in to unfollow artists"
        })
    }

    const userId = request.session.userId
    const targetId = request.body?.targetId

    if (typeof targetId !== "string" || !ObjectId.isValid(targetId)) {
        return response.status(400).json({
            "success": false,
            "message": "Invalid artist ID"
        })
    }

    // Remove artist from following list
    const unfollow_c = await followsCollection.updateOne({
            userId
        }, {
            $pull: {
                following: targetId.toLowerCase()
            }
        },

    )

    return response.status(200).json({
        "success": true,
        "message": "Artist unfollowed successfully"
    })

})


// Get followed artists
app.get("/M01087823/follow", async (request, response) => {

    if (!request.session.userId) {
        return response.status(401).json({
            "success": false,
            "message": "You must be logged in to view following artists"
        })
    }

    const userId = request.session.userId

    const followDoc = await followsCollection.findOne({
        userId
    })

    const following = followDoc?.following ?? []

    // Convert id into ObjectIds
    const artistIds = following.map(id => new ObjectId(id))

    // Get artist details
    const artists = await usersCollection.find({
        _id: {
            $in: artistIds
        }
    }, {
        projection: {
            _id: 1,
            username: 1
        }
    }).toArray()

    return response.status(200).json({
        "success": true,
        "following": following,
        "artists": artists
    })
})


// Load the personalised feed
app.get("/M01087823/feed", async (request, response) => {

    // Check if the user is logged in
    if (!request.session.userId) {
        return response.status(401).json({
            "success": false,
            "message": "You must be logged in to view your feed"
        })
    }

    const userId = request.session.userId

    const followDoc = await followsCollection.findOne({
        userId
    })

    const following = followDoc?.following ?? []

    // Find posts from followed artists only
    const posts = await contentsCollection.find({
        userId: {
            $in: following,
            $ne: userId
        }
    }).sort({
        createdAt: -1
    }).toArray()

    // Convert artist IDs to ObjectIds
    const artistIds = following.map(id => new ObjectId(id))

    // Get artist names
    const artists = await usersCollection.find({
        _id: {
            $in: artistIds
        }
    }, {
        projection: {
            _id: 1,
            username: 1
        }
    }).toArray()

    // Add usernames to posts
    posts.forEach(post => {
        const artist = artists.find(user =>
            user._id.toString() === post.userId
        )

        post.username = artist?.username ?? "Unknown artist"
    })
    return response.status(200).json({
        "success": true,
        "posts": posts
    })
})


// Get the user's profile
app.get("/M01087823/profile", async (request, response) => {

    if (!request.session.userId) {
        return response.status(401).json({
            success: false,
            message: "You must be logged in"
        })
    }

    const userId = request.session.userId

    // Get user details
    const user = await usersCollection.findOne({
        _id: new ObjectId(userId)
    }, {
        projection: {
            username: 1
        }
    })

    if (!user) {
        return response.status(404).json({
            success: false,
            message: "User not found"
        })
    }

    // Get the user's posts
    const posts = await contentsCollection.find({
        userId
    }).sort({
        createdAt: -1
    }).toArray()

    // Get following count
    const followDoc = await followsCollection.findOne({
        userId
    })

    const following = followDoc?.following ?? []

    // Count followers
    const followers = await followsCollection.countDocuments({
        following: userId
    })

    return response.status(200).json({
        success: true,
        username: user.username,
        postCount: posts.length,
        followingCount: following.length,
        followerCount: followers,
        posts: posts
    })
})

// Api music

// Get suggested artists from MusicBrainz
app.get("/M01087823/suggestedartists", async (request, response) => {
    try {
        // Request artists from MusicBrainz
        const result = await axios.get(
            "https://musicbrainz.org/ws/2/artist/?query=tag:pop%20AND%20(type:person%20OR%20type:group)&fmt=json&limit=5", {
                headers: {
                    "User-Agent": "SONIQ/1.0 (YOUR_CONTACT_EMAIL)"
                }
            }
        )

        // Return the artists to the frontend
        return response.json({
            "success": true,
            "artists": result.data.artists
        })
    } catch (error) {
        console.log(error.message)
        console.log(error.response?.status)
        console.log(error.response?.data)

        return response.status(500).json({
            "success": false,
            "message": "Failed to retrieve artists"
        })
    }
})

// Send music questions to SONIQ AI
app.post("/M01087823/askai", async (request, response) => {

    // Check if the user is logged in
    if (!request.session.userId) {
        return response.status(401).json({
            "success": false,
            "message": "You must be logged in to use SONIQ AI"
        })
    }

    // Get the user's question
    const question = request.body?.question

    // Check if the question is empty
    if (typeof question !== "string" || question.trim() === "") {
        return response.status(400).json({
            "success": false,
            "message": "Question cannot be empty"
        })
    }

    try {
        // Send the question to the Groq API
        const result = await axios.post(
            "https://api.groq.com/openai/v1/chat/completions", {
                "model": "openai/gpt-oss-20b",

                "messages": [{
                        role: "system",
                        content: "You are SONIQ, a helpful music assistant. Keep answers concise and age-appropriate."
                    },
                    {
                        role: "user",
                        content: question.trim()
                    }
                ]
            },
            {
                headers: {
                    "Authorization": "Bearer " + process.env.GROQ_API_KEY,
                    "Content-Type": "application/json"
                }
            }
        )

        // Return the AI answer
        return response.status(200).json({
            "success": true,
            "answer": result.data.choices[0].message.content
        })

    } catch (error) {
        console.log(error.message)

        return response.status(500).json({
            "success": false,
            "message": "SONIQ AI failed to respond"
        })
    }
})

// Search for music using the iTunes API
app.get("/M01087823/tracks", async (request, response) => {

    const artist = request.query.artist

    // Check the artist name
    if (typeof artist !== "string" || artist.trim() === "") {
        return response.status(400).json({
            "success": false,
            "message": "Please provide an artist name"
        })
    }

    try {
        // Get up to five songs from iTunes
        const result = await axios.get("https://itunes.apple.com/search", {
            params: {
                term: artist.trim(),
                media: "music",
                entity: "song",
                limit: 5
            }
        })

        // Return the songs to the frontend
        return response.status(200).json({
            "success": true,
            "tracks": result.data.results
        })

    } catch (error) {
        console.log(error.message)

        return response.status(500).json({
            "success": false,
            "message": "Failed to retrieve tracks"
        })
    }
})

// Publish a new track
app.post("/M01087823/publishtrack", async (request, response) => {

    // Check if the user is logged in
    if (!request.session.userId) {
        return response.status(401).json({
            "success": false,
            "message": "You must be logged in to publish music"
        })
    }

    // Get the track title
    const title = request.body?.title

    // Check if the title is empty
    if (typeof title !== "string" || title.trim() === "") {
        return response.status(400).json({
            "success": false,
            "message": "Please enter a track title"
        })
    }

    // Check if an audio file was uploaded
    if (!request.files || !request.files.audioFile) {
        return response.status(400).json({
            "success": false,
            "message": "Please select an audio file"
        })
    }

    const audioFile = request.files.audioFile

    // Only allow one audio file
    if (Array.isArray(audioFile)) {
        return response.status(400).json({
            "success": false,
            "message": "Please upload only one audio file"
        })
    }

    // Check the audio file extension and MIME type
    if (!audioFile.name.toLowerCase().endsWith(".mp3") ||
        audioFile.mimetype !== "audio/mpeg") {
        return response.status(400).json({
            "success": false,
            "message": "Only MP3 files are allowed"
        })
    }

    // Check if the file is empty or too large
    if (audioFile.size === 0 || audioFile.truncated) {
        return response.status(400).json({
            "success": false,
            "message": "Audio file is empty or too large"
        })
    }

    // Generate a unique filename
    const filename = uuidv4() + ".mp3"

    try {
        // Save the audio file
        await audioFile.mv("./public/audio/" + filename)

        // Create the track details
        const newTrack = {
            userId: request.session.userId,
            username: request.session.username,
            title: title.trim(),
            filename: filename,
            createdAt: new Date()
        }

        // Save the track in MongoDB
        await trackCollection.insertOne(newTrack)

        return response.status(201).json({
            "success": true,
            "message": "Track published successfully"
        })

    } catch (error) {
        console.log(error.message)

        return response.status(500).json({
            "success": false,
            "message": "Failed to publish track"
        })
    }
})

// Get all published tracks
app.get("/M01087823/publishedtracks", async (request, response) => {

    // Check if the user is logged in
    if (!request.session.userId) {
        return response.status(401).json({
            success: false,
            message: "You must be logged in"
        })
    }

    try {
        // Get tracks with the newest first
        const tracks = await trackCollection.find({}).sort({
            createdAt: -1
        }).toArray()

        // Return the tracks to the frontend
        return response.status(200).json({
            success: true,
            tracks: tracks
        })

    } catch (error) {
        console.log(error.message)

        return response.status(500).json({
            success: false,
            message: "Failed to retrieve published tracks"
        })
    }
})

// Start the server
app.listen(PORT, function () {
    console.log("Express listening on port 8080.");
});