FROM node:22-alpine AS frontend-build
WORKDIR /frontend
COPY frontend/package*.json ./
RUN npm install --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim
RUN useradd -u 10001 -m app
WORKDIR /app
COPY backend/app.py ./app.py
COPY --from=frontend-build /backend/static ./static
USER 10001
EXPOSE 8080
ENV PYTHONUNBUFFERED=1
CMD ["python", "app.py"]
