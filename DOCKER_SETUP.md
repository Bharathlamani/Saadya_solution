# MySQL Setup with Docker - Windows

## Prerequisites
- Docker Desktop installed: https://www.docker.com/products/docker-desktop

## Quick Start

### 1. Start MySQL Container
```powershell
cd d:\Saadya_solution\Saadya_solution
docker-compose up -d
```

### 2. Wait for MySQL to be ready (10-20 seconds)
```powershell
docker-compose logs -f mysql
```
Wait until you see: "ready for connections"

### 3. Seed the Database
```powershell
cd backend
python seed_data.py
```

### 4. Run the Backend Server
```powershell
uvicorn server:app --reload --port 8001
```

## Useful Commands

### Check if MySQL is running
```powershell
docker-compose ps
```

### Stop MySQL
```powershell
docker-compose down
```

### View MySQL logs
```powershell
docker-compose logs mysql
```

### Connect to MySQL manually
```powershell
docker exec -it glazing_mysql mysql -u glazing_user -p glazing_hub
```
(Password: glazing_pass_2025)

### Reset MySQL (delete all data)
```powershell
docker-compose down -v
docker-compose up -d
```

## Troubleshooting

### Port 3306 already in use
```powershell
docker-compose.yml
# Change: ports: - "3307:3306" (change 3306 to 3307)
# Update backend/.env: DATABASE_URL=mysql+aiomysql://glazing_user:glazing_pass_2025@localhost:3307/glazing_hub
```

### Docker daemon not running
- Open Docker Desktop application

### Connection refused
```powershell
docker-compose logs mysql
# Wait for "ready for connections" message
```
