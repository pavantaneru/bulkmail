FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy app source
COPY . .

# Copy .env.local if it exists
COPY .env.local* ./

# Expose port
EXPOSE 3000

# Start the app in development mode
CMD ["npm", "run", "dev"]
