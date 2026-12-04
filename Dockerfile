FROM node:22-bookworm-slim AS manifests
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/

FROM manifests AS frontend-build
RUN npm ci --workspace=frontend --include=dev
COPY frontend/ frontend/
RUN npm run build --workspace=frontend

FROM manifests AS sandbox
RUN npm ci --workspace=backend --omit=dev && npm cache clean --force
COPY backend/src/ backend/src/
COPY --from=frontend-build /app/frontend/dist/ frontend/dist/
RUN mkdir -p /app/uploads/products && chown -R node:node /app/uploads
USER node
WORKDIR /app/backend
EXPOSE 5000
CMD ["node", "src/server.js"]
