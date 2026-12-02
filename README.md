# MLBB Tournament Hub

A simple static website for Mobile Legends: Bang Bang tournament registration, results search and player profiles.

## Files
- `index.html` - page structure
- `style.css` - design
- `script.js` - logic and sample data (edit `TOURNAMENTS` and `SEED_PLAYERS`)
- `netlify.toml` - Netlify settings

## Deploy
1. Push these files to a GitHub repository.
2. In Netlify: Add new site > Import an existing project > GitHub > select the repo.
3. Build command: leave empty. Publish directory: `.`
4. Deploy. Every push to GitHub redeploys automatically.

## Note
Registrations are saved in the visitor's browser only (localStorage).
To collect registrations from everyone, use Netlify Forms or Supabase/Firebase.
