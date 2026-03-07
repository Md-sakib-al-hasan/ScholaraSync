# Base image
FROM node:20-alpine

# Create app directory
WORKDIR /app

# Install app dependencies
COPY package*.json ./
COPY prisma ./prisma/

RUN npm install

# Copy source code
COPY . .

# Generate Prisma client
RUN npx prisma generate --schema prisma/schema

# Build the application
RUN npm run build

# Expose the port
EXPOSE 3520

# Start the application
CMD ["npm", "run", "dev"]
