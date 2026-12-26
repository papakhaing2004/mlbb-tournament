# Lord's Arena - MLBB Tournament Website

Files: index.html, style.css, script.js, netlify.toml

## Deploy
1. Upload all files (not the folder) to a GitHub repository.
2. Netlify: Add new site > Import an existing project > GitHub > choose the repo.
3. Build command: empty. Publish directory: .
4. Deploy.

## Get registrations in your Gmail
1. Netlify > your site > Forms > Enable form detection.
2. Redeploy the site (detection only starts with the next deploy).
3. Forms > Submission notifications > add an Email notification for the form "registration" with your Gmail address.
4. If Netlify emails you a confirmation link, click it.
5. Send a test registration on the live site. Check Spam too.

## Edit your data
Open script.js and change TOURNAMENTS and SEED_PLAYERS at the top.
