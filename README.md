<picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/cover-dark.svg"><img src=".github/assets/cover-light.svg" width="100%" alt="OckhamLink. Shave the excess, simplify the truth."></picture>

<p align="center">
  <a href="https://ockhamlink.vercel.app"><img src="https://img.shields.io/badge/Live_demo-c4122f?style=for-the-badge&logo=vercel&logoColor=white" alt="Live demo"></a>
  <a href="https://github.com/valdemarvictorleitecarvalho/OckhamLink/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/valdemarvictorleitecarvalho/OckhamLink/ci.yml?branch=main&style=for-the-badge&label=CI" alt="CI status"></a>
  <a href="https://sonarcloud.io/summary/new_code?id=valdemarvictorleitecarvalho_OckhamLink"><img src="https://img.shields.io/sonar/coverage/valdemarvictorleitecarvalho_OckhamLink?server=https%3A%2F%2Fsonarcloud.io&style=for-the-badge" alt="Coverage"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-334252?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"> <img src="https://img.shields.io/badge/React-334252?style=for-the-badge&logo=react&logoColor=white" alt="React"> <img src="https://img.shields.io/badge/Vite-334252?style=for-the-badge&logo=vite&logoColor=white" alt="Vite"> <img src="https://img.shields.io/badge/NestJS-334252?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS"> <img src="https://img.shields.io/badge/Redis-334252?style=for-the-badge&logo=redis&logoColor=white" alt="Redis"> <img src="https://img.shields.io/badge/Docker-334252?style=for-the-badge&logo=docker&logoColor=white" alt="Docker"> <img src="https://img.shields.io/badge/Google_Cloud-334252?style=for-the-badge&logo=googlecloud&logoColor=white" alt="Google Cloud"> <img src=".github/assets/badge-aws.svg" alt="AWS">
</p>

OckhamLink is a URL shortener that also works the other way around, since a short link hides where it goes. You can paste a long URL and get a short one with its QR code, or paste a short link and see its destination before clicking it. The name comes from Ockham's razor, which shaves off whatever is in excess.

## Screens

<table><tr><td width="50%" align="center"><img src=".github/assets/screens/shorten.jpg" alt="Paste a long URL"><br><sub>Paste a long URL</sub></td><td width="50%" align="center"><img src=".github/assets/screens/shorten-filled.jpg" alt="Ready to shorten"><br><sub>Ready to shorten</sub></td></tr><tr><td width="50%" align="center"><img src=".github/assets/screens/shortened.jpg" alt="Short link with its QR code"><br><sub>Short link with its QR code</sub></td><td width="50%" align="center"><img src=".github/assets/screens/resolve.jpg" alt="The other side of the panel"><br><sub>The other side of the panel</sub></td></tr><tr><td width="50%" align="center"><img src=".github/assets/screens/resolved.jpg" alt="Destination shown before any click"><br><sub>Destination shown before any click</sub></td><td width="50%" align="center"><img src=".github/assets/screens/redirect-loading.jpg" alt="Opening a short link"><br><sub>Opening a short link</sub></td></tr><tr><td width="50%" align="center"><img src=".github/assets/screens/not-found.jpg" alt="A code that does not exist"><br><sub>A code that does not exist</sub></td><td></td></tr></table>

On a phone the two panels are stacked.

<table><tr><td width="33%" align="center"><img src=".github/assets/screens/mobile-shorten.jpg" alt="Shorten"><br><sub>Shorten</sub></td><td width="33%" align="center"><img src=".github/assets/screens/mobile-shortened.jpg" alt="Result"><br><sub>Result</sub></td><td width="33%" align="center"><img src=".github/assets/screens/mobile-resolve.jpg" alt="Resolve"><br><sub>Resolve</sub></td></tr></table>

## How it works

<picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/architecture-dark.svg"><img src=".github/assets/architecture-light.svg" width="100%" alt="Architecture of OckhamLink"></picture>

1. The API validates the URL and looks it up in Redis, returning the existing code if that URL was already shortened.
2. Otherwise it takes the next number from an atomic counter (`INCR`) and encodes it with Sqids, so two links never get the same code and there is no need to draw a random one and check for collisions.
3. Opening a short link loads the site, which asks the API for the destination and then redirects the browser.

## Decisions and trade-offs

| Decision | Why | What it costs |
| --- | --- | --- |
| Redis as the only database | The data is a counter and two keys per link | Durability depends on how Redis persists (locally, append-only file) |
| Counter encoded with Sqids | Unique codes without retries | Codes follow a sequence, so they are not secrets |
| Redirect made by the site | The short link and the app share one domain | One request more than a direct 302, and it needs JavaScript |
| Deploys with OpenID Connect (Workload Identity on Google Cloud, an IAM role on AWS) | No long-lived cloud key stored in GitHub | More setup on the first time |

Keep in mind that there are limits I know about. Links do not expire, there is no rate limit, the QR code comes from an external service (api.qrserver.com), and two requests for the same new URL at the same moment can create two codes.

## Run it locally

You only need Docker and Git.

```bash
git clone https://github.com/valdemarvictorleitecarvalho/OckhamLink.git
cd OckhamLink
docker compose up
```

The app opens at http://localhost:5173, the API at http://localhost:3000 and its Swagger page at http://localhost:3000/api.

## Tests

The frontend uses Vitest with Testing Library and the backend uses Jest with Supertest. Husky runs lint and commit message checks before each commit, and build and tests before each push.

```bash
npm ci --prefix backend && npm run test:cov --prefix backend
npm ci --prefix frontend && npm run test:cov --prefix frontend
```

## How AI was used

I wrote the application by hand. AI came in later, to help with this README and its images, a fix in the copy button and the tests for the app setup, the routes and the copy fallback.

---

<p align="center"><sub>Built by <a href="https://valdemarcarvalho.vercel.app/work/ockhamlink">Valdemar Carvalho</a></sub></p>
