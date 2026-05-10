#!/bin/bash
set -e

# Create PostgreSQL user and database
sudo -u postgres psql <<'EOF'
CREATE USER neighbourreads WITH PASSWORD 'NR_pr0d_2026!Sec';
CREATE DATABASE neighbourreads OWNER neighbourreads;
GRANT ALL PRIVILEGES ON DATABASE neighbourreads TO neighbourreads;
\l
EOF

echo "Database and user created successfully"
