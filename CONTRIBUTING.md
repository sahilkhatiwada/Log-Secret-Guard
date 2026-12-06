# Contributing to log-secret-guard

Thank you for considering contributing to log-secret-guard! This document provides guidelines and instructions for contributing.

## Code of Conduct

Please be respectful and professional in all interactions. We're building a welcoming community.

## Getting Started

### Prerequisites

- Node.js ≥ 20.0.0
- npm ≥ 10.0.0
- Git
- Text editor or IDE

### Local Setup

```bash
# Clone the repository
git clone https://github.com/sahilkhatiwada/Log-Secret-Guard.git
cd log-secret-guard

# Install dependencies
npm install

# Verify everything works
npm test
npm run lint
npm run build
```

### Development Commands

```bash
# Watch mode (auto-rebuild on changes)
npm run dev

# Run tests once
npm test

# Run tests with UI
npm test:ui

# Run tests with coverage
npm test:coverage

# Check TypeScript types
npm run type-check

# Lint code
npm run lint

# Format code
npm run format

# Build package
npm run build

# View available scripts
npm run
```

## Making Changes

### 1. Create a Branch

```bash
git checkout develop
git pull origin develop
git checkout -b feature/your-feature-name
```

Branch naming convention:
- `feature/feature-name` - New features
- `fix/bug-name` - Bug fixes
- `docs/update-name` - Documentation
- `test/test-name` - Tests
- `chore/task-name` - Maintenance

### 2. Make Your Changes

**Keep changes focused and logical:**
- One feature/fix per branch
- Keep commits small and meaningful
- Write clear commit messages

**Follow our code style:**
- Run `npm run format` before committing
- Use TypeScript strict mode
- Add JSDoc comments for public APIs
- Write unit tests for new features

### 3. Test Your Changes

```bash
# Type check
npm run type-check

# Lint
npm run lint

# Format
npm run format

# Test
npm test

# Build
npm run build
```

All must pass before creating a PR.

### 4. Commit Your Changes

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```bash
git add .
git commit -m "type(scope): description"
```

Examples:
```
feat(core): add field redaction
fix(patterns): handle special characters
docs(readme): add example
test(core): improve coverage
```

### 5. Push & Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create a PR on GitHub with:
- Clear title following conventions
- Description of changes
- Why this change is needed
- Testing notes
- Link related issues: `Closes #123`

## Pull Request Process

1. **Title**: Use conventional format: `type(scope): description`

2. **Description Template**:
   ```markdown
   ## Description
   Brief explanation of changes

   ## Related Issues
   Closes #123

   ## Changes Made
   - Change 1
   - Change 2

   ## Testing
   - How to test these changes
   - Any edge cases covered

   ## Checklist
   - [ ] Tests added/updated
   - [ ] Types updated
   - [ ] Documentation updated
   - [ ] Lint passes
   - [ ] Build succeeds
   ```

3. **Reviews**: Address feedback and re-request review

4. **Merge**: Once approved and CI passes, maintainer will merge

## Writing Tests

Place tests in `tests/` directory following the structure:

```
tests/
├── core/
│   ├── basic.test.ts
│   └── presets.test.ts
├── integrations/
│   └── console.test.ts
└── edge-cases/
    └── security.test.ts
```

**Test Example:**
```typescript
import { describe, it, expect } from 'vitest';
import { createLogGuard } from '../src/index';

describe('Core Functionality', () => {
  it('should redact passwords', () => {
    const guard = createLogGuard();
    const result = guard.redact({ password: 'secret123' });
    expect(result.password).not.toBe('secret123');
    expect(result.password).toContain('[REDACTED]');
  });
});
```

## Documentation

- Update `README.md` for user-facing changes
- Update `RELEASE_NOTES.md` for releases
- Add JSDoc comments for public APIs
- Update examples in `examples/` directory

## Security Issues

**Do NOT create a public issue for security vulnerabilities!**

Instead, email security concerns to the maintainer privately. We take security seriously.

## Questions?

- Check existing [issues](https://github.com/sahilkhatiwada/Log-Secret-Guard/issues)
- Review [documentation](./README.md)
- Ask in an issue discussion

## Recognition

Contributors will be recognized in RELEASE_NOTES.md and GitHub contributors page.

Thank you for helping make log-secret-guard better! 🎉
