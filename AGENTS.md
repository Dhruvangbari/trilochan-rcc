<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Trilochan RCC — Development & Deployment Workflow

- **Repository:** `Dhruvangbari/trilochan-rcc` (private)
- **Production branch:** `main`
- **Hosting:** Vercel native Git integration (do NOT create duplicate deployment workflows)
- **CI Checks:** `.github/workflows/ci.yml` validates every push/PR to `main`

### Required workflow for every website modification

1. Implement the requested change cleanly while keeping existing working features intact.
2. Test the modified functionality (including mobile, tablet, and desktop layouts where UI changed).
3. Run the pre-release validation script:
   ```bash
   npm run release:check
   ```
   This runs: secret scan → `npm run typecheck` → `npm run lint` → `npm test` → `npm run build`.
4. Review `git status` and `git diff` to ensure NO `.env.local`, `.data/`, `public/uploads/`, `assets/originals/flagged-for-review/`, or credentials are staged.
5. Present a concise summary of changes.
6. Commit with a clear, descriptive message and push approved, verified changes to `origin main`.
7. Never push broken code, never force-push, and never continuously push every individual file save.
8. Confirm Vercel deployment status and report the live URL and any errors.

### Security rules

- Never hardcode passwords, tokens, or `SUPABASE_SERVICE_ROLE_KEY`.
- Never enable demo admin login in production (`isDevSandboxAllowed()` enforces `NODE_ENV === "development"`).
- Always keep customer `enquiries` private behind `public.is_admin()` RLS and `requireAdminSession()`.
- Keep `assets/originals/flagged-for-review/` out of `public/` and out of Git until the owner verifies third-party branding rights.
