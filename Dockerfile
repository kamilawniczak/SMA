# Use the official PHP image with the latest LTS version
FROM php:8.1-fpm-alpine AS php

# Install system dependencies, PHP extensions, and make
RUN apk add --no-cache \
    bash \
    git \
    curl \
    libpng-dev \
    libjpeg-turbo-dev \
    freetype-dev \
    oniguruma-dev \
    libxml2-dev \
    zip \
    unzip \
    make \  
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j$(nproc) gd mbstring pdo pdo_mysql

# Install Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Use the official Node.js image with the latest LTS version
FROM node:lts-alpine AS node

# Set working directory
WORKDIR /app

# Copy PHP and Composer from the previous stage
COPY --from=php /usr/local/bin/php /usr/local/bin/php
COPY --from=php /usr/bin/composer /usr/bin/composer

# Install make in the Node.js stage as well
RUN apk add --no-cache make

# Copy application files
COPY . .

# Install Node.js dependencies
RUN npm install --production

# Expose port 8080
EXPOSE 8080

# Start the application
CMD ["npm", "start"]
