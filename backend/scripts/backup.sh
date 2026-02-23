#!/bin/bash

# Configuration
DB_NAME=${DB_DATABASE}
DB_USER=${DB_USERNAME}
DB_PASS=${DB_PASSWORD}
BUCKET_NAME="pos-saas-backups"
DATE=$(date +%Y-%m-%d_%H-%M-%S)
BACKUP_DIR="/var/www/backups"
FILE_NAME="db_backup_$DATE.sql.gz"

# Ensure backup directory exists
mkdir -p $BACKUP_DIR

# Perform MySQL Dump
echo "Starting backup of $DB_NAME..."
mysqldump -u$DB_USER -p$DB_PASS $DB_NAME | gzip > $BACKUP_DIR/$FILE_NAME

# Upload to S3 (Using AWS CLI or DigitalOcean Spaces)
# aws s3 cp $BACKUP_DIR/$FILE_NAME s3://$BUCKET_NAME/daily/

# Retention Policy (Delete local backups older than 7 days)
find $BACKUP_DIR -type f -mtime +7 -name "*.sql.gz" -delete

echo "Backup completed: $FILE_NAME"

# Notification (Optional)
# curl -X POST -H 'Content-type: application/json' --data '{"text":"✅ Backup Successful: '$FILE_NAME'"}' https://hooks.slack.com/services/T000...
