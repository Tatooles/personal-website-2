# Personal Website Design Spec

**Date:** 2026-04-18
**Project:** New personal website scaffold in `/Users/kevintatooles/Desktop/Projects/personal-website-2`

## Goal

Create a new Next.js personal website foundation in this directory using the App Router, TypeScript, Tailwind CSS, and ESLint. The scaffold should initialize git and provide a clean, extensible base for a personal site with pages for home, about, projects, writing, and contact.

## Product Direction

This site should follow a hybrid personal-brand direction. It should balance a personal introduction, project showcase, and writing presence rather than over-optimizing for either a portfolio-only or editorial-only structure.

The initial content model should be file-based from day one. Both projects and writing should be backed by local MDX content so the scaffold can scale naturally without requiring an immediate CMS or backend.

The contact page should remain static in the initial scaffold. It should present email and social links only, with no form submission backend and no partially wired form UI.

## Architecture

The application will be built with Next.js App Router in TypeScript. Top-level routes will include:

- `/`
- `/about`
- `/projects`
- `/writing`
- `/contact`

All routes will share one global layout that includes:

- Site metadata
- A primary header with navigation
- A consistent page container
- A footer

The home page will function as the hub of the site. It should include:

- A short personal introduction
- A selected projects section
- A selected writing section
- A call to contact

The structure should remain intentionally lean. The scaffold will not include a CMS, database, analytics integration, dynamic contact backend, or complex animation system.

## Content Model

Projects and writing will each be stored as local MDX collections in the repository.

### Projects

Project entries should live in a dedicated content directory and include frontmatter fields for:

- `title`
- `summary`
- `date`
- `slug`
- Optional metadata such as `tags`, `status`, or `featured`

### Writing

Writing entries should live in a separate content directory and include frontmatter fields for:

- `title`
- `summary`
- `date`
- `slug`
- Optional metadata such as `tags` or `featured`

Both collections should support:

- Index pages that render sorted entry lists
- Dynamic detail pages by slug
- Reuse of the same content-loading utilities on the home page

## Components And Data Flow

The shared UI layer should stay small and explicit. The scaffold should include reusable components for:

- Site header
- Site footer
- Page container
- Section heading
- Content cards used by project and writing lists

Site identity and navigation configuration should live in a single structured config module so core personal-brand details can be edited in one place.

Content should be loaded from the filesystem on the server side. MDX files should be parsed into typed metadata objects and consumed by:

- The projects listing page
- The writing listing page
- Dynamic project detail routes
- Dynamic writing detail routes
- The home page for selected and recent content sections

The contact page should also consume structured config data so email and social links are defined in one source of truth rather than handwritten in page markup.

## Visual Direction

The visual system should be clean, restrained, and appropriate for a personal site. It should prioritize readability, strong typography, and a polished but not overdesigned layout. The initial scaffold should establish a solid visual baseline without locking the project into a heavy brand system.

## Error Handling

If a requested project or writing slug does not exist, the corresponding route should return `notFound()`.

If a content file has invalid or missing required frontmatter, the content loader should fail loudly during development. Silent fallbacks are out of scope for the initial scaffold because the content source is local and developer-controlled.

## Testing And Verification

Testing should focus on the most important logic in the scaffold:

- Content loader behavior
- Frontmatter parsing
- Sorting and selection logic for projects and writing

The implementation should avoid building a large test suite for static marketing copy. Verification should also include:

- ESLint
- A production `next build`

## Git And Repository Setup

Git should be initialized in this directory as part of the setup.

The repository should include a sensible Next.js `.gitignore`. If the visual brainstorming companion leaves local artifacts under `.superpowers/`, that path should also be ignored.

## Out Of Scope

The initial scaffold will not include:

- CMS integration
- Database storage
- Contact form submission backend
- Authentication
- Analytics
- Tag filtering UI
- Search
- RSS
- Complex animations or motion systems

## Success Criteria

The scaffold is successful when:

1. The directory contains a working Next.js App Router project using TypeScript, Tailwind CSS, and ESLint.
2. Git is initialized.
3. Routes exist for home, about, projects, writing, and contact.
4. Projects and writing are backed by local MDX content with typed loading utilities.
5. Listing and detail pages render content from the filesystem.
6. The home page surfaces selected projects and writing entries from the same content source.
7. Contact renders static email and social links from structured site configuration.
8. Lint and production build pass.
