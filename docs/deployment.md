# Deployment Guide

## Prerequisites

1. Node.js 18+ installed
2. MongoDB database (local or cloud)
3. Cloud storage account (AWS S3, Cloudinary, etc.)
4. Google OAuth credentials (optional)

## Environment Variables

Create a `.env.production` file with the following variables:

```
# MongoDB Connection
MONGODB_URI=mongodb://username:password@host:port/database

# NextAuth Configuration
NEXTAUTH_SECRET=your_nextauth_secret_here
NEXTAUTH_URL=https://yourdomain.com

# Google OAuth (optional)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Cloud Storage (optional)
CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name
# or
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=your_aws_region
AWS_S3_BUCKET=your_s3_bucket_name
```

## Building the Application

1. Install dependencies:
   ```bash
   npm install
   ```

2. Build the application:
   ```bash
   npm run build
   ```

## Deployment Options

### Vercel (Recommended)

1. Push your code to a Git repository
2. Connect the repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy!

### Docker

Create a Dockerfile:

```dockerfile
FROM node:18-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:18-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t treasure-hunt .
docker run -p 3000:3000 treasure-hunt
```

### Traditional Server

1. Build the application:
   ```bash
   npm run build
   ```

2. Start the production server:
   ```bash
   npm start
   ```

## Database Setup

### MongoDB Atlas

1. Create a MongoDB Atlas account
2. Create a new cluster
3. Create a database user
4. Add your server IP to the whitelist
5. Get the connection string and add it to your environment variables

### Local MongoDB

1. Install MongoDB locally
2. Start the MongoDB service
3. Create a database named `treasurehunt`
4. Use the connection string: `mongodb://localhost:27017/treasurehunt`

## Seeding Initial Data

After deployment, seed the database with initial data:

```bash
npm run seed
```

This will create:
- Sample colleges
- Sample users (admin, event admin, student)
- Sample questions
- Sample QR codes

## Monitoring and Logging

### Error Monitoring

Set up error monitoring with Sentry:

1. Create a Sentry account
2. Create a new project
3. Install the Sentry SDK:
   ```bash
   npm install @sentry/nextjs
   ```
4. Configure Sentry in your application

### Logging

The application uses a simple logger that outputs to the console. For production, consider:

1. Using a logging service like LogDNA or Datadog
2. Setting up log rotation
3. Configuring log levels appropriately

## SSL/HTTPS

For production deployments, always use HTTPS:

### Vercel

Automatically provided for custom domains.

### Other Platforms

1. Obtain an SSL certificate (Let's Encrypt is free)
2. Configure your web server to use HTTPS
3. Set up automatic certificate renewal

## Scaling

### Horizontal Scaling

For high-traffic events:

1. Use a load balancer
2. Deploy multiple instances
3. Use Redis for session storage
4. Use a CDN for static assets

### Database Optimization

1. Create appropriate indexes
2. Monitor slow queries
3. Consider database sharding for very large datasets

## Backup and Recovery

### Database Backup

1. Set up automated backups for your MongoDB database
2. Test restore procedures regularly
3. Store backups in multiple locations

### File Backup

1. Back up uploaded files (selfies, PDFs)
2. Use versioned storage when possible

## Security Considerations

### Environment Variables

Never commit environment variables to version control. Use your deployment platform's secret management.

### Rate Limiting

The application includes basic rate limiting. For production, consider:

1. Using Redis for distributed rate limiting
2. Configuring appropriate limits for your expected traffic
3. Setting up alerts for rate limit violations

### CORS

Configure CORS appropriately for your domain:

```javascript
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: 'https://yourdomain.com'
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET, POST, PUT, DELETE, OPTIONS'
          },
          {
            key: 'Access-Control-Allow-Headers',
            value: 'Content-Type, Authorization'
          }
        ]
      }
    ];
  }
};
```

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check your MONGODB_URI
   - Ensure your database is accessible
   - Verify firewall settings

2. **Authentication Not Working**
   - Check NEXTAUTH_SECRET
   - Verify NEXTAUTH_URL matches your deployment URL
   - Check Google OAuth credentials if used

3. **File Uploads Not Working**
   - Check cloud storage credentials
   - Verify file size limits
   - Check storage bucket permissions

### Getting Help

1. Check the application logs
2. Review error messages
3. Consult the documentation
4. Reach out to the community