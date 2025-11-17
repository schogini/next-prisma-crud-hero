# FROM node:20-alpine

# WORKDIR /app

# COPY package.json package-lock.json* ./
# RUN npm install

# COPY . .

# EXPOSE 3000

FROM node:20-bookworm

WORKDIR /app

# Install deps
COPY package.json package-lock.json* ./
RUN npm install

# Copy the rest of the app
COPY . .

EXPOSE 3000

# The actual command is provided by docker-compose (command: ...)
