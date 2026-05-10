#!/bin/bash
set -e

# Update NEXTAUTH_URL to domain
cd /home/ubuntu/community-library
sed -i 's|NEXTAUTH_URL=.*|NEXTAUTH_URL="https://bookbeez.in"|' .env
echo "Updated .env:"
grep NEXTAUTH_URL .env

# Update Nginx to use domain name
sudo tee /etc/nginx/sites-available/neighbourreads > /dev/null <<'NGINX'
server {
    listen 80;
    server_name bookbeez.in www.bookbeez.in;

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

sudo nginx -t && sudo systemctl reload nginx
echo "Nginx updated for bookbeez.in"

# Restart app
pm2 restart neighbourreads --update-env
echo "App restarted"
echo "Done!"
