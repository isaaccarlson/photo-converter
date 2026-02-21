# CLAUDE.md — photo-converter

## Project Overview

**photo-converter** is a photo/image conversion utility. The repository is currently in its initial setup phase with no source code committed yet. This file establishes project conventions and guidance for AI assistants contributing to the codebase.

## Repository Status

This is a **new repository** — no source code, build configuration, or tests exist yet. The first contributions should focus on scaffolding the project (choosing a language/framework, setting up the build system, and implementing core conversion functionality).

## Project Structure

```
photo-converter/
├── CLAUDE.md          # This file — AI assistant guidance
└── .git/              # Git repository
```

> As the project grows, update this section to reflect the actual directory layout.

## Development Workflow

### Git Conventions

- **Branch naming**: Feature branches use the pattern `claude/<description>-<session-id>`
- **Commit messages**: Use clear, descriptive messages in imperative mood (e.g., "Add JPEG to PNG conversion", "Fix EXIF metadata handling")
- **Push target**: Always push to the designated feature branch, never directly to `main`

### Getting Started

Since the project is new, the first steps are:

1. Choose the tech stack (language, framework, dependencies)
2. Initialize the project (package.json, pyproject.toml, Cargo.toml, etc.)
3. Set up linting, formatting, and testing infrastructure
4. Implement core image conversion functionality

### Code Style

- Follow the conventions of whichever language/framework is chosen
- Configure a linter and formatter from the start
- Keep functions focused and single-purpose
- Write tests alongside new features

### Testing

- Set up a test framework during initial project scaffolding
- Write unit tests for conversion logic
- Include integration tests for end-to-end file conversion workflows
- Run the full test suite before committing

## Key Conventions for AI Assistants

1. **Read before writing** — Always read existing files before modifying them
2. **Minimal changes** — Only make changes that are directly requested or clearly necessary
3. **No over-engineering** — Keep solutions simple; avoid premature abstractions
4. **Security awareness** — Validate file inputs, handle untrusted image data safely, avoid path traversal vulnerabilities
5. **Update this file** — When the project structure, build system, or conventions change, update CLAUDE.md to reflect the current state
