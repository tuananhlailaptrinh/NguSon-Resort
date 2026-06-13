# Git Workflow

## Branching Strategy

### Main Branches
- `main` - Production-ready code (protected)
- `develop` - Integration branch for features

### Feature Branches
- `feature/module-{N}-{name}` - e.g., `feature/module-1-auth`
- `feature/uc-{NN}-{name}` - e.g., `feature/uc-01-login`
- `bugfix/{description}` - e.g., `bugfix/fix-login-403`
- `hotfix/{description}` - e.g., `hotfix/vnpay-callback-url`
- `refactor/{description}` - e.g., `refactor/reorganize-repo`

## Commit Conventions
```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`, `ci`

**Examples:**
- `feat(auth): add JWT token generation`
- `fix(payment): correct VNPay callback URL`
- `docs(api): update module 5 flow documentation`
- `refactor(structure): reorganize into AI-driven directories`
- `test(invoice): add unit tests for invoice creation`

## Pull Request Rules
1. PR must target `develop` branch
2. PR title must follow commit convention
3. At least 1 review required before merge
4. All tests must pass on CI
5. No merge conflicts with target branch
6. Include implementation report reference

## Merge Strategy
- Use `Squash and Merge` for feature branches
- Use `Rebase and Merge` for keeping clean history
- No `Merge Commit` unless necessary for release branches