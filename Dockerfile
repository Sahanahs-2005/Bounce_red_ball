FROM node:20-alpine

WORKDIR /app

COPY index.html styles.css server.js ./
COPY js ./js

ENV PORT=8080
EXPOSE 8080

CMD ["node", "server.js"]
