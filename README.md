# Phantom Frontier Online

A tiny server so you and your friends can see each other, chat, and watch each other's stand effects in the same world.
Everyone opens the SAME web address. The game connects automatically.

## What it does
- Shows other players as characters with name tags, their stand, and their cars
- Shared chat (press T, or the ONLINE button)
- Shows each other's ability effects
- Up to 24 players (change with the MAX_PLAYERS setting)

Enemies, loot and quests are still separate on each phone. This is co-op presence, not a shared battle server.

## Run it on your computer (test)
1. Install Node.js 18 or newer from nodejs.org
2. In this folder run:  npm install  then  npm start
3. Open http://localhost:3000 in two browser tabs. Press T to see the online panel.
4. Friends on the same Wi-Fi can open http://YOUR-COMPUTER-IP:3000

## Put it online for free (Render.com, about 5 minutes)
1. Make a free account at github.com and create a new repository. Upload these four files: server.js, package.json, index.html, README.md
2. Make a free account at render.com. Choose New, then Web Service, and connect your GitHub repository.
3. Settings: Runtime Node, Build command  npm install , Start command  npm start , Instance type Free.
4. Click Create. After a minute you get an address like https://phantom-frontier.onrender.com
5. Send that address to your friends. Everyone opens it, taps START, and they will appear in each other's worlds.

Note: free servers go to sleep when nobody plays. The first visit after a long break can take about 30 seconds to wake up.

## Other free hosts
Glitch, Replit, Railway and Fly.io all work the same way: upload the files and run  npm start . The server reads the PORT setting automatically.

## Using the game file separately
If you open the game from a saved file instead of the server address, tap ONLINE, type your server address (for example wss://phantom-frontier.onrender.com) and tap Connect.
