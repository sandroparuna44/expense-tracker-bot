FROM node:22-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
ENV DATABASE_FILE=/data/expenses.db
VOLUME /data
CMD ["node", "src/index.js"]
