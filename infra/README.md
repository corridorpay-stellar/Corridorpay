# Infrastructure

`docker-compose.yml` at the repository root starts PostgreSQL, Redis, the API, an API worker process, and the Next.js frontend. For production, use managed PostgreSQL/Redis and separate web/API/worker deployments; do not expose the internal data services to the public internet.
