# Step 1: Start with official Python 3.11 (slim = smaller size, faster build)
FROM python:3.11-slim

# Step 2: Set the working directory inside the container
WORKDIR /app

# Step 3: Copy requirements first (so Docker caches this layer — faster rebuilds)
COPY requirements.txt .

# Step 4: Install all Python packages
RUN pip install --no-cache-dir -r requirements.txt

# Step 5: Copy all backend code into the container
COPY . .

# Step 6: Tell Railway/Docker this app runs on port 8000
EXPOSE 8000

# Step 7: The command that starts your FastAPI app
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
