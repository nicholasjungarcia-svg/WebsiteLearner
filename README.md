# Waypoint

Waypoint is a small, responsive prototype for a learning assistant that helps people get oriented on websites and practice game strategies.

## Run it

Open `index.html` in a browser. No build step or dependencies are required. The maze game, keyboard controls, route finder, learning modes, URL validation, and demo playbooks all run locally.

## What works in this prototype

- Switch between learning a website and learning a game.
- Enter a URL to get a general, safe first-steps playbook.
- Try the built-in maze, move with the arrow keys, or watch the shortest route found with breadth-first search.
- Explore the sample session cards and responsive layout.

## Important limitation

The prototype does **not** visit or inspect arbitrary external websites. Browsers restrict one site from reading another site's pages, and many websites disallow embedding or automation. A production version would need a user-approved browser extension or remote-browser integration, clear permissions, and a policy-compliant connection. It should not bypass logins, paywalls, CAPTCHAs, or site protections, and should ask before taking consequential actions.

## Files

- `index.html` — app structure and content
- `styles.css` — responsive visual design
- `app.js` — interactions and local maze demo
