# Stage 1: Build the React application
FROM node:20-alpine AS builder

WORKDIR /frontend

# Copy package files and install dependencies first
COPY package*.json ./
RUN npm install

# Copy all source code and build for production
COPY . .
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:alpine

# Remove default Nginx content
RUN rm -rf /usr/share/nginx/html/*

# Copy the built React app from the builder stage
COPY --from=builder /frontend/dist /usr/share/nginx/html

# Copy custom Nginx config for React Router SPA support
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
