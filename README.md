[![SonarQube Cloud](https://sonarcloud.io/images/project_badges/sonarcloud-light.svg)](https://sonarcloud.io/summary/new_code?id=Mealblocks_mealblocks-web)

# Mealblocks Web

Mealblocks is a mobile-first recipe holder that lets one person choose recipes for breakfast, lunch, snack, and dinner. The application is built with React, TypeScript, and Vite and stores its state in the browser.

## Local development

The supported runtime is Node.js 24 with npm 11 or newer.

```bash
nvm use
npm ci
npm run dev
```

Run the local quality checks with:

```bash
npm run lint
npm run test:coverage
npm run test:e2e
npm run build
```

The Playwright suite builds and serves the production bundle under `/mealblocks-web/`, matching the GitHub Pages deployment path.

## Container image

Build and run the production container locally:

```bash
docker build -t mealblocks-web:local .
docker run --rm -p 8080:8080 mealblocks-web:local
```

The application is available at `http://127.0.0.1:8080` and the container health endpoint is `http://127.0.0.1:8080/healthz`.

Successful `main` pipelines publish these image tags:

- `ghcr.io/mealblocks/mealblocks-web:latest`
- `ghcr.io/mealblocks/mealblocks-web:sha-<commit>`

Both `linux/amd64` and `linux/arm64` platforms are published with an SBOM and build provenance.

## Main CI/CD pipeline

The workflow at `.github/workflows/main.yml` runs on every push to `main` and can also be started manually.

| Job | Responsibility |
| --- | --- |
| Setup | Validate the lockfile and warm the npm dependency cache. |
| Build | Compile the Pages production bundle and upload the deployment artifact. |
| Test | Run Vitest with LCOV coverage and the production Playwright acceptance suite. |
| QualityGate | Run oxlint, analyze with SonarQube Cloud, and block on the Sonar quality gate. |
| Publish Docker image | Publish multi-platform `latest` and commit tags to GitHub Container Registry. |
| Deploy | Deploy the verified build to GitHub Pages. |

Publishing and deployment only run after the build, tests, lint, and Sonar quality gate have all passed. External GitHub Actions are pinned to reviewed release commits and Dependabot checks action, npm, and Docker updates weekly.

## One-time repository setup

### SonarQube Cloud

1. Import `Mealblocks/mealblocks-web` into [SonarQube Cloud](https://sonarcloud.io/).
2. Disable SonarQube Cloud Automatic Analysis for the project because analysis is performed by CI.
3. In **Settings → Secrets and variables → Actions → Variables**, add:
   - `SONAR_ORGANIZATION`: the organization key shown by SonarQube Cloud.
   - `SONAR_PROJECT_KEY`: the project key shown by SonarQube Cloud.
4. In **Settings → Secrets and variables → Actions → Secrets**, add:
   - `SONAR_TOKEN`: a project analysis token created in SonarQube Cloud.

The pipeline intentionally fails in `QualityGate` when any of these settings is missing. Secret values are never stored in the repository.

### GitHub Pages

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, select **GitHub Actions** as the source.
3. Optionally restrict the generated `github-pages` environment to the `main` branch.

After a successful pipeline, the application is published at:

`https://mealblocks.github.io/mealblocks-web/`

Client-side routes use hashes, for example `https://mealblocks.github.io/mealblocks-web/#/ricette`, so refreshes and shared links work on static hosting.

### GitHub Container Registry

The workflow uses the repository `GITHUB_TOKEN`; no registry password is required. The organization must allow GitHub Actions to create packages. After the first publication, set the `mealblocks-web` container package visibility to public in the package settings when anonymous pulls are required.
