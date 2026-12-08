FROM node:22-alpine AS base
RUN corepack enable
WORKDIR /repo
COPY package.json pnpm-workspace.yaml .npmrc ./
COPY packages/shared/package.json packages/shared/package.json
COPY apps/api/package.json apps/api/package.json
RUN pnpm install --no-frozen-lockfile
COPY packages/shared packages/shared
COPY apps/api apps/api
RUN pnpm --filter @corridorpay/shared build
RUN pnpm --filter @corridorpay/api build
EXPOSE 4000
CMD ["pnpm", "--filter", "@corridorpay/api", "start"]
