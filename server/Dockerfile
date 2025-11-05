FROM node:18-alpine

WORKDIR /usr/src/app

COPY server/package.json server/package-lock.json ./
RUN npm ci --only=production

COPY server/src ./src
COPY server/data ./data
COPY server/.env.example .env.example

ENV NODE_ENV=production
EXPOSE 4000
CMD ["node", "src/index.js"]
