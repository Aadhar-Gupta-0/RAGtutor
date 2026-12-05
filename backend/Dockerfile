FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1     FASTEMBED_CACHE_PATH=/app/.fastembed

WORKDIR /app

COPY requirements-api.txt .
RUN pip install -r requirements-api.txt

# Download the embedding model at build time, so the first question after a deploy
# does not wait for a 130 MB download (the shipped index was embedded with it).
RUN python -c "from fastembed import TextEmbedding; TextEmbedding('nomic-ai/nomic-embed-text-v1.5-Q')"

COPY . .

# Hosts such as Render pass the port in $PORT.
CMD ["sh", "-c", "uvicorn api:app --host 0.0.0.0 --port ${PORT:-8000}"]
