# server/Dockerfile
FROM python:3.11-slim

# System deps for OpenCV/ultralytics
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl ffmpeg libsm6 libxext6 libgl1 libglib2.0-0 \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy requirements and install
COPY server/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend code
COPY server /app/server

EXPOSE 8000

# Healthcheck for docker
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD curl -f http://localhost:8000/api/health || exit 1

# Start
COPY server/start.sh /app/start.sh
RUN chmod +x /app/start.sh
CMD ["/app/start.sh"]


