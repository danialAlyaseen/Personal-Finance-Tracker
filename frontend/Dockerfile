# --- Stage 1: build the static React app ---
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# The API URL is baked into the static build at build time (Vite env vars
# are compile-time, not runtime). docker-compose passes this as a build arg.
ARG VITE_APP_API_URL=http://localhost:5000/api
ENV VITE_APP_API_URL=$VITE_APP_API_URL

RUN npm run build

# --- Stage 2: serve the built files with nginx ---
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
