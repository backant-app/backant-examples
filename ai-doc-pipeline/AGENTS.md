<!-- BEGIN BACKANT INSTRUCTIONS -->
## Backant project guidance

- Inspect backant.config.json (or bestudio.config.json in older projects) and the existing project files before making changes.
- Use the installed Backant skill in .agents/skills/backant/ or .claude/skills/backant/ when available; rely on CLI help and validate for the installed version's actual behavior.
- Follow the project's existing Backant file structure and supported definitions.
- Run backant validate after changing project definitions.
- Use backant dev for watch-mode validate & push during development.
- Check the target before pushing: Cloud is the default; use --staging when targeting an isolated staging stack. --env selects the environment (dev/staging/prod) on that target.
- Use backant <command> --help to check current CLI commands and options.
<!-- END BACKANT INSTRUCTIONS -->
