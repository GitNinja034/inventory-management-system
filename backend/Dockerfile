# Use official Python 3.11 slim base image to keep the image small
FROM python:3.11-slim

# Set working directory inside the container
WORKDIR /backend

# Copy the requirements file first (this layer is cached by Docker)
COPY requirements.txt .

# Install all Python libraries
RUN pip install --no-cache-dir -r requirements.txt

# Copy the full application source code
COPY . .

# Expose port 8000 for the FastAPI server
EXPOSE 8000

# Command to run the application using Uvicorn ASGI server
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
