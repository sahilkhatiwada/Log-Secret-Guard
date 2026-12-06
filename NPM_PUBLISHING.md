# NPM Publishing Guide for log-secret-guard

This guide walks you through publishing the log-secret-guard package to npm.

## Prerequisites

- npm account: https://www.npmjs.com/signup
- Node.js ≥ 20.0.0 installed
- Logged into npm locally: `npm login`
- Two-factor authentication (2FA) enabled on your npm account (recommended)
- GitHub personal access token (for GitHub Actions integration)

## Pre-Publishing Checklist

- [ ] All tests passing locally: `npm test`
- [ ] Code lints successfully: `npm run lint`
- [ ] TypeScript compiles without errors: `npm run type-check`
- [ ] Build completes successfully: `npm run build`
- [ ] Version updated in package.json (follow semver)
- [ ] CHANGELOG.md or RELEASE_NOTES.md updated
- [ ] README.md is current and accurate
- [ ] All commits are on master branch
- [ ] Git tag created for the version: `git tag v1.0.0`

## Publishing Locally

### Step 1: Verify Your Account

\`\`\`bash
npm whoami
# Should output your npm username
\`\`\`

### Step 2: Verify Build & Tests

\`\`\`bash
npm run build
npm test
npm run lint
npm run type-check
\`\`\`

### Step 3: Update Version

Update version in package.json following [semantic versioning](https://semver.org/):

\`\`\`bash
npm version patch  # 1.0.0 → 1.0.1 (bug fixes)
npm version minor  # 1.0.0 → 1.1.0 (new features)
npm version major  # 1.0.0 → 2.0.0 (breaking changes)
\`\`\`

### Step 4: Publish to npm

\`\`\`bash
npm publish
\`\`\`

### Step 5: Create Git Tag & Push

\`\`\`bash
git tag v1.0.0
git push origin master --tags
\`\`\`

## Verifying Publication

After publishing:

\`\`\`bash
# Check npm registry
npm view log-secret-guard

# Install from npm
npm install log-secret-guard

# Verify exports work
node -e "console.log(require('log-secret-guard'))"
\`\`\`

## Package Visibility

Your package is now public. See it at:
- npm: https://www.npmjs.com/package/log-secret-guard
- GitHub: https://github.com/sahilkhatiwada/Log-Secret-Guard

## Resources

- npm Publishing Docs: https://docs.npmjs.com/cli/v10/commands/npm-publish
- Semantic Versioning: https://semver.org/
