---
name: backant
description: Use when creating, inspecting, validating, or deploying a Backant project with the backant CLI.
---
<!-- managed-by: backant | version: 0.5.25 | sha256: 6c8ac16da0136df6f1c099f2cdccf268346e20c9c596e52fcf48e268223e9845 -->

# Backant project entrypoint

This project-local skill is intentionally small. Before changing Backant definitions, run `backant skill show` and follow the current workflow and safety instructions printed by the installed CLI.

When changing models or Flows, also run `backant skill show --ref project-definitions`. For auth/email run `backant skill show --ref auth-and-email`, and for file uploads / built-in Storage run `backant skill show --ref storage`. The CLI output is the current source of truth; do not rely on remembered or invented commands and schemas.

Run `backant validate` after changing project definitions. Fix reported issues and validate again before saying the work is complete. Do not push or deploy unless the user explicitly requests it.
