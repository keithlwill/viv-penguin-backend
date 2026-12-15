FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
# Cloud Run sets PORT (8080 by default); index.js reads it.
CMD ["node", "index.js"]
