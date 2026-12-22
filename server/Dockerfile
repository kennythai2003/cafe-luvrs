# syntax=docker/dockerfile:1
FROM node:26-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# generate only reads the schema, but the config insists on a url
RUN DATABASE_URL=postgresql://unused npx prisma generate && npm run build

# one-off tasks: database migrations and the cafe import
FROM build AS jobs
ENV NODE_ENV=production
ADD --chmod=644 https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem /etc/ssl/rds.pem
ENV NODE_EXTRA_CA_CERTS=/etc/ssl/rds.pem
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/* && chown node /app
USER node
CMD ["npm", "run", "db:migrate"]

FROM node:26-slim AS api
WORKDIR /app
ENV NODE_ENV=production
# lets node verify the certificate of an rds database
ADD --chmod=644 https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem /etc/ssl/rds.pem
ENV NODE_EXTRA_CA_CERTS=/etc/ssl/rds.pem
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3001
CMD ["node", "dist/index.js"]
