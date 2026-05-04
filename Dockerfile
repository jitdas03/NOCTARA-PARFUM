FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Cloud Run sets the PORT environment variable
ENV PORT 8080

# Run the web service on container startup.
CMD exec uvicorn main:app --host 0.0.0.0 --port ${PORT}
