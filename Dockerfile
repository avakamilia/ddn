FROM node:24-alpine AS base

ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app

# install dependencies
FROM base AS dependencies

COPY package.json package-lock.json ./
RUN npm ci

# run the build
FROM base AS build

COPY --from=dependencies app/node_modules ./node_modules
COPY . .

RUN npm run build

# final stage where we copy the built image and remove the useless junk
FROM base AS run

ENV NODE_ENV=production
ENV HOSTNAME="0.0.0.0"
ENV PORT=3000

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
RUN mkdir .next
RUN chown nextjs:nodejs .next

# stupid nextjs build bullshit requires uss to copy the static files
# here. Is this indicated anywhere in the docs? No. I had to dig to issue
# #49283 on GitHub to find any indication of what was going wrong.
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static/
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
