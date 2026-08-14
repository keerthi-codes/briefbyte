import pymysql
from app.core.config import settings

def create_database_if_not_exists():
    url = settings.DATABASE_URL
    if not url.startswith("mysql"):
        return
    
    # Parse mysql+pymysql://user:pass@host:port/dbname
    # Typical format: mysql+pymysql://root:@localhost:3306/notewise
    try:
        # Very basic parsing for default setup
        import urllib.parse
        part1 = url.split("://")[1] # root:@localhost:3306/notewise
        credentials, rest = part1.split("@")
        user = credentials.split(":")[0]
        password = urllib.parse.unquote(credentials.split(":")[1]) if ":" in credentials else ""
        
        host_port, dbname = rest.split("/")
        host = host_port.split(":")[0]
        port = int(host_port.split(":")[1]) if ":" in host_port else 3306
        
        print(f"Ensuring MySQL database '{dbname}' exists at {host}:{port}...")
        
        conn = pymysql.connect(host=host, port=port, user=user, password=password)
        cursor = conn.cursor()
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS {dbname}")
        conn.commit()
        cursor.close()
        conn.close()
        print("Database checked/created successfully!")
    except Exception as e:
        print(f"Warning: Could not auto-create database (it might already exist, or MySQL isn't running). Error: {e}")

if __name__ == "__main__":
    create_database_if_not_exists()
