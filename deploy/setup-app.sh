#!/bin/bash
set -e

echo "=== Installing Nginx and PM2 ==="
sudo apt-get install -y -qq nginx > /dev/null 2>&1
sudo npm install -g pm2 > /dev/null 2>&1
echo "Nginx and PM2 installed"

echo "=== Configuring Nginx reverse proxy ==="
sudo tee /etc/nginx/sites-available/neighbourreads > /dev/null <<'NGINX'
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 86400;
    }
}
NGINX

sudo ln -sf /etc/nginx/sites-available/neighbourreads /etc/nginx/sites-enabled/neighbourreads
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl enable nginx
echo "Nginx configured"

echo "=== Setting up application ==="
cd /home/ubuntu/community-library

# Install dependencies
npm install --production=false 2>&1 | tail -3
echo "Dependencies installed"

# Generate Prisma client
npx prisma generate
echo "Prisma client generated"

# Run database migrations
npx prisma db push
echo "Database migrations applied"

# Build the Next.js app
npm run build 2>&1 | tail -5
echo "Build complete"

# Start with PM2
pm2 delete neighbourreads 2>/dev/null || true
pm2 start npm --name "neighbourreads" -- start
pm2 save
pm2 startup systemd -u ubuntu --hp /home/ubuntu 2>&1 | grep "sudo" | bash || true
echo "PM2 process started"

echo ""
echo "=== Deployment complete! ==="
echo "App should be accessible at http://152.70.67.150"
