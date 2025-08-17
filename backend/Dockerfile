# backend/Dockerfile
FROM node:20-alpine
WORKDIR /app

# copy package first (leverages layer cache)
COPY package.json package-lock.json* ./
RUN npm install --production

# copy code
COPY . .

EXPOSE 3001
CMD ["node", "index.js"]

