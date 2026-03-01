# ======================
# Builder Stage
# ======================
FROM node:20-alpine AS builder

RUN apk add --no-cache python3 make g++ openssl postgresql-client

WORKDIR /app

COPY package.json package-lock.json ./

COPY src/prisma ./src/prisma

# install all dependencies (including devDependencies for build)
RUN npm ci --loglevel=verbose

COPY . .

RUN npx prisma generate --schema=src/prisma/schema.prisma

# build typescript
RUN npm run build

FROM node:20-alpine

RUN apk add --no-cache openssl postgresql-client

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci --only=production --ignore-scripts

# copy built app from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/src/generated ./src/generated
COPY --from=builder /app/src/prisma ./src/prisma

# switch to non-root user
USER node

EXPOSE 3000


HEALTHCHECK --interval=30s --timeout=3s --start-period=40s \
  CMD node -e "require('http').get('http://localhost:3000/status', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

CMD ["node", "dist/app.js"]