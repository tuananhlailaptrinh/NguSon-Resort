# Project Rules

- **Git Diff Usage**: Always use `git --no-pager diff -- <relative-file-path>` when checking file changes. Never use `git diff` with the default pager.
- **Path Format**: Do not use absolute Windows paths unless necessary; prefer relative paths.
- **Maven Compilation**: Do not rerun Maven compilation unless Java/backend source code has actually changed.
