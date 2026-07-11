# --- Backend: Node.js + Express API ---
FROM node:20-alpine

WORKDIR /app

# Install dependencies first (cached layer — only re-runs when package*.json changes)
COPY package*.json ./
RUN npm ci --omit=dev

# Copy the rest of the source
COPY . .

ENV NODE_ENV=production
EXPOSE 5000

CMD ["node", "index.js"]
