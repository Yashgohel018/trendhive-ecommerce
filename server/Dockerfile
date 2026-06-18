FROM node:20-alpine

WORKDIR /app

# Copy package list and install dependencies
COPY package*.json ./
RUN npm install --omit=dev

# Copy server code
COPY . .

# Expose server port
EXPOSE 5000

# Create volume mount point for database file
RUN mkdir -p /app/data

ENV NODE_ENV=production
ENV PORT=5000

CMD ["node", "server.js"]
