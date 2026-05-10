#!/bin/bash
set -e

# =============================================================================
# Bookbeez Production Deployment Script
# Server: OCI instance at 152.70.67.150
# SSH User: ubuntu
# App Path: /home/ubuntu/community-library
# Domain: bookbeez.in
# =============================================================================

# --- Configuration ---
SERVER_IP="152.70.67.150"
SSH_USER="ubuntu"
SSH_KEY="${SSH_KEY_PATH:-$HOME/Downloads/ssh-key-2026-04-20.key}"
REMOTE_APP_DIR="/home/ubuntu/community-library"
PM2_PROCESS="neighbourreads"
TARBALL="community-library-deploy.tar.gz"

# --- Validate SSH key ---
if [ ! -f "$SSH_KEY" ]; then
  echo "ERROR: SSH key not found at $SSH_KEY"
  echo "Set SSH_KEY_PATH env var or place key at the default path."
  exit 1
fi

SSH_CMD="ssh -o StrictHostKeyChecking=no -i $SSH_KEY $SSH_USER@$SERVER_IP"
SCP_CMD="scp -i $SSH_KEY"

echo "=== Deploying to $SERVER_IP ==="

# --- Step 1: Package code ---
echo "  Packaging code..."
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_DIR"
tar -czf "/tmp/$TARBALL" \
  --exclude=node_modules \
  --exclude=.next \
  --exclude=.env \
  --exclude=.git \
  -C . .
echo "  Package created"

# --- Step 2: Upload to server ---
echo "  Uploading to server..."
$SCP_CMD "/tmp/$TARBALL" "$SSH_USER@$SERVER_IP:/home/ubuntu/$TARBALL"
echo "  Upload complete"

# --- Step 3: Deploy on server ---
echo "  Deploying on server..."
$SSH_CMD bash -s <<REMOTE
set -e
cd $REMOTE_APP_DIR

# Extract (preserve .env)
tar -xzf /home/ubuntu/$TARBALL --overwrite
echo "    Files extracted"

# Install dependencies
npm install 2>&1 | tail -3
echo "    Dependencies installed"

# Generate Prisma client
npx prisma generate 2>&1 | tail -2
echo "    Prisma client generated"

# Push schema changes
npx prisma db push 2>&1 | tail -3
echo "    Schema pushed"

# Build
npm run build 2>&1 | tail -5
echo "    Build complete"

# Restart PM2
pm2 restart $PM2_PROCESS --update-env
echo "    PM2 restarted"

# Cleanup
rm -f /home/ubuntu/$TARBALL

# Verify
sleep 2
pm2 list
REMOTE

# --- Cleanup local ---
rm -f "/tmp/$TARBALL"

echo ""
echo "=== Deployment complete! ==="
echo "    Site: https://bookbeez.in"
