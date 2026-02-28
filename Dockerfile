# ======================
# Stage 1: builder
# ======================
FROM node:22-alpine AS builder

# install build dependencies
RUN apk add --no-cache python3 make g++ openssl postgresql-client

WORKDIR /app

COPY package.json package-lock.json ./

# install all dependencies (including devDependencies for build)
RUN npm ci

# copy source code
COPY . .

# generate prisma client
RUN npx prisma generate --schema=src/prisma/schema.prisma

# build typescript
RUN npm run build

# ======================
# Stage 2: production
# ======================
FROM node:22-alpine

# install only runtime dependencies
RUN apk add --no-cache openssl postgresql-client

WORKDIR /app

COPY package.json package-lock.json ./

# install only production dependencies
RUN npm ci --only=production --ignore-scripts

# copy built app from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/src/generated ./src/generated
COPY --from=builder /app/src/prisma ./src/prisma

# switch to non-root user
USER node

# expose app port
EXPOSE 3000

# health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s \
  CMD node -e "require('http').get('http://localhost:3000/status', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# start app
CMD ["node", "dist/app.js"]