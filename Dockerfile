FROM python:3.12-slim
RUN useradd -u 10001 -m app
WORKDIR /app
COPY backend/app.py ./app.py
USER 10001
EXPOSE 8080
ARG APP_VERSION=v1
ENV PYTHONUNBUFFERED=1
ENV APP_VERSION=${APP_VERSION}
CMD ["python", "app.py"]
