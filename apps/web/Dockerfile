FROM node:22-alpine AS base
ARG NEXT_PUBLIC_API_URL=http://localhost:4000
ARG NEXT_PUBLIC_STELLAR_NETWORK_PASSPHRASE="Test SDF Network ; September 2015"
ARG NEXT_PUBLIC_STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org
ARG NEXT_PUBLIC_STELLAR_USDC_ISSUER=
ARG NEXT_PUBLIC_STELLAR_EURC_ISSUER=
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_STELLAR_NETWORK_PASSPHRASE=$NEXT_PUBLIC_STELLAR_NETWORK_PASSPHRASE
ENV NEXT_PUBLIC_STELLAR_HORIZON_URL=$NEXT_PUBLIC_STELLAR_HORIZON_URL
ENV NEXT_PUBLIC_STELLAR_USDC_ISSUER=$NEXT_PUBLIC_STELLAR_USDC_ISSUER
ENV NEXT_PUBLIC_STELLAR_EURC_ISSUER=$NEXT_PUBLIC_STELLAR_EURC_ISSUER
RUN corepack enable
WORKDIR /repo
COPY package.json pnpm-workspace.yaml .npmrc ./
COPY packages/shared/package.json packages/shared/package.json
COPY apps/web/package.json apps/web/package.json
RUN pnpm install --no-frozen-lockfile
COPY packages/shared packages/shared
COPY apps/web apps/web
RUN pnpm --filter @corridorpay/shared build
RUN pnpm --filter @corridorpay/web build
EXPOSE 3000
CMD ["pnpm", "--filter", "@corridorpay/web", "start"]
