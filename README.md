# cafe luvrs

[![ci](https://github.com/kennythai2003/cafe-luvrs/actions/workflows/ci.yml/badge.svg)](https://github.com/kennythai2003/cafe-luvrs/actions/workflows/ci.yml)

Find, save and review coffee shops. List-first like Beli, kept like a journal, with about 16,900 real cafes
and bakeries in San Francisco, Los Angeles and New York.

**Stack:** React, React Native (Expo), TypeScript, Tailwind · Node, Express, Prisma · PostgreSQL + PostGIS · OAuth 2.0 (Google) ·
Docker, nginx · GitHub Actions · Terraform for AWS

![Home page](docs/images/home.jpg)

| Search real shops | Shop page | Website on a phone |
| --- | --- | --- |
| ![Search results for tartine in San Francisco](docs/images/search.jpg) | ![A sample shop page with hours and stamped vibe words](docs/images/cafe.jpg) | <img src="docs/images/phone-cafe.jpg" width="220" alt="The same shop page on a phone"> |

The home and shop pages above show the demo's fictional sample data; search shows real shops.

### The phone app

![Home, a shop and a review in the iPhone app](docs/images/app.jpg)

## What it does

- **Search** by name, street, city or kind, with typo-tolerant names ("tartne" still finds Tart to Tart).
- **Accounts** with Google or email. Saves, lists and reviews live in PostgreSQL; reviews are public, emails never are.
- **A phone app** (tested in the iPhone simulator; Android is configured but untested) on the same accounts, with cafes sorted by distance from you.
- **Demo mode** for anyone signed out, kept entirely in the browser.
- **Repeatable imports** from [Overture Maps](https://overturemaps.org) open data that merge duplicate listings and
  add nothing when run twice.

## Architecture

```mermaid
flowchart LR
  browser([Browser and phone app]) --> cdn[CloudFront]
  cdn -->|web app| s3[(S3)]
  cdn -->|"/api/*"| lb[Private load balancer]
  subgraph vpc [VPC]
    lb --> api1[API copy 1<br/>ECS Fargate]
    lb --> api2[API copy 2<br/>ECS Fargate]
    api1 & api2 --> db[(PostgreSQL + PostGIS<br/>RDS)]
    job[Import job] --> db
  end
  overture[(Overture Maps<br/>open data)] --> job
  api1 & api2 <-->|OAuth| google[Google]
```

This is the high-availability setup in [`infra/aws`](infra/aws/README.md); the default runs one API copy to
save money. The Terraform is tested against a mocked AWS and **has not been deployed yet**. Locally, nginx
plays the part of CloudFront and the load balancer, in front of the same API image.

Decisions worth explaining:

- **PostgreSQL for everything.** The data is relational, PostGIS sorts by distance, and trigram indexes handle
  search. There is no cache or search cluster because the measurements below did not call for one.
- **The API is stateless.** Sessions are in the database, so any copy can answer any request.
- **Writes are idempotent.** The client picks ids and uses `PUT`, so a retry cannot create a second review.
- **Accounts are not linked by email.** Emails are not verified yet, so joining a password account to a Google
  one could hand it to whoever registered the address first.

## Performance

Two API copies behind nginx on one laptop, with a mix of shop pages, searches, city browsing and distance sorting:

| | Before | After |
| --- | --- | --- |
| p99 latency at 100 requests/s | 1,070 ms | 45 to 135 ms |
| Peak throughput | not measured | about 1,800 to 3,000 requests/s |
| Failed requests when an API copy is killed | 20 | 0 |

Ranges cover separate runs. Search used to scan every cafe; a generated text column with a trigram index and a
composite index for browsing fixed that. The failed requests went away once nginx gave up on a dead copy
after one second and retried the other. The test is [`infra/load/load.mjs`](infra/load/load.mjs).

## Run it

Needs Node 26 and Docker Desktop.

```bash
npm install && npm --prefix server install
cp server/.env.example server/.env     # then set BETTER_AUTH_SECRET
npm --prefix server run db:up          # postgres + postgis in docker
npm --prefix server run db:migrate
npm --prefix server run db:generate
npm --prefix server run import:cafes -- "San Francisco"   # also "Los Angeles", "New York"
npm run dev                            # web + api at http://localhost:5174
npm --prefix server test               # api tests, against the local database
```

For the phone app, see [`mobile`](mobile/README.md).

For Google sign-in, create an OAuth web client with the redirect URI
`http://localhost:5174/api/auth/callback/google` and put its id and secret in `server/.env`.

To run the production images at http://localhost:8080: `docker compose --profile full up -d --build`

Every push lints and builds the web app, tests the API against a real PostgreSQL, drives the phone app's screens
against a running API, builds the images and
validates the Terraform.

## Where things are

```
src/luvrs/      the web app: pages, phone layout, journal styling
src/lib, store  api client; app state that syncs to the account
src/concepts/   the five earlier designs, see docs/CONCEPTS.md
mobile/         the phone app
server/         Express API, Prisma schema and migrations, import job, tests
infra/aws/      Terraform      infra/local/  nginx      infra/load/  load test
```

## Not done yet

- Opening hours, prices, menus and photos of real shops: the open data does not include them.
- Password reset, email verification, photo uploads and following real people.

Cafe data © [Overture Maps Foundation](https://docs.overturemaps.org/attribution/) and its sources. Sample photos from Unsplash.
