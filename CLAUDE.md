# CLAUDE.md — photo-converter

This is a browser-based photo converter tool. It uses HTML, CSS, and vanilla JavaScript only — no frameworks, no backend. It uses the Canvas API for all image processing. The site will be hosted on GitHub Pages. Keep the code clean, well-commented, and organized. Use a modern, minimal visual style.

## Project Structure

```
photo-converter/
├── CLAUDE.md       # AI assistant guidance
├── index.html      # Main HTML page
├── styles.css      # Stylesheet
└── app.js          # Application logic
```

## Git Conventions

- **Branch naming**: Feature branches use the pattern `claude/<description>-<session-id>`
- **Commit messages**: Use clear, descriptive messages in imperative mood
- **Push target**: Always push to the designated feature branch, never directly to `main`

## Key Conventions for AI Assistants

1. **Read before writing** — Always read existing files before modifying them
2. **Minimal changes** — Only make changes that are directly requested or clearly necessary
3. **No over-engineering** — Keep solutions simple; avoid premature abstractions
4. **Security awareness** — Validate file inputs, handle untrusted image data safely
5. **Update this file** — When the project structure or conventions change, update CLAUDE.md
