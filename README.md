# SONIQ

SONIQ is a music social networking website where users can share posts, follow artists, discover music and upload their own songs.

## How to run the website

1. Extract the ZIP file and open the project folder in VS Code.
2. Make sure Node.js and MongoDB are installed.
3. Open the terminal and type:

   `npm install`

4. Make sure MongoDB is running.

## Database setup

I have included a backup of my MongoDB database in the database_dump folder.

To restore the database, make sure MongoDB Database Tools is installed and run this command from the project folder:

`mongorestore --uri="mongodb://localhost:27017" ./database_dump`

This will restore the soniq database with the existing users, posts, follows and tracks.

Keep the uploads and audio folders inside the public folder because they contain the uploaded images and music.


## Starting the server

Run the following command in the terminal:

`node server.mjs`

Then open your browser and go to:

http://localhost:8080

Do not use Live Server.

## How to use the website

- Register an account and log in.
- Use Home to create posts and upload images.
- Use Discover to search for artists and posts.
- Follow other artists to see their posts on Home.
- Use Following to view or unfollow artists.
- Use Profile to view your posts and account information.
- Use Music Library to search for music, play previews and upload MP3 files.
- Use SONIQ AI on the Home page to ask music-related questions.
- Click Logout when finished.

An internet connection is needed for the external APIs.

To stop the server, press Ctrl+C in the terminal.
