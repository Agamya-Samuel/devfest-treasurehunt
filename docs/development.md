# Development Guide

## Prerequisites

1. Node.js 18+ installed
2. MongoDB database (local or cloud)
3. Git installed
4. Code editor (VS Code recommended)

## Getting Started

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd devfest-treasurehunt
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` and fill in the required values.

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser to http://localhost:3000

## Project Structure

```
├── app/                 # Next.js app directory
│   ├── api/             # API routes
│   ├── auth/            # Authentication pages
│   ├── qr/              # QR code pages
│   ├── admin/           # Admin dashboard
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Home page
├── models/              # MongoDB models
├── lib/                 # Utility libraries
├── utils/               # Helper functions
├── config/              # Configuration files
├── docs/                # Documentation
├── scripts/             # Utility scripts
├── public/              # Static assets
└── typings/             # TypeScript declarations
```

## Development Workflow

### Creating New Components

1. Create a new component in the appropriate directory
2. Use TypeScript for type safety
3. Follow the existing code style
4. Add tests if applicable

### Creating New API Routes

1. Create a new file in `app/api/` following the Next.js App Router structure
2. Use the appropriate HTTP methods (GET, POST, PUT, DELETE)
3. Implement proper error handling
4. Add authentication/authorization as needed

### Database Models

1. Define new models in the `models/` directory
2. Use Mongoose schemas
3. Add appropriate indexes
4. Update the seed script if needed

## Code Style and Quality

### TypeScript

- Use TypeScript for all new code
- Define interfaces for complex objects
- Use strict typing where possible

### ESLint

The project uses ESLint for code quality. Run the linter with:
```bash
npm run lint
```

### Prettier

The project uses Prettier for code formatting. Format your code with:
```bash
npm run format
```

## Testing

### Unit Tests

Run unit tests with:
```bash
npm test
```

### Integration Tests

Integration tests are located in the `__tests__` directory.

### Manual Testing

1. Test all user flows
2. Test error conditions
3. Test edge cases
4. Test on different devices/browsers

## Database Development

### Local MongoDB

For local development, you can use a local MongoDB instance:

1. Install MongoDB locally
2. Start the MongoDB service
3. Update your `.env.local` with:
   ```
   MONGODB_URI=mongodb://localhost:27017/treasurehunt
   ```

### MongoDB Atlas

For cloud development:

1. Create a MongoDB Atlas account
2. Create a new cluster
3. Get the connection string
4. Update your `.env.local` with the Atlas connection string

### Seeding Data

Seed the database with sample data:
```bash
npm run seed
```

## Environment Variables

### Development

Create a `.env.local` file with development settings.

### Testing

Create a `.env.test` file with test settings.

### Production

Environment variables are set in your deployment platform.

## Debugging

### Console Logging

Use `console.log` for debugging during development.

### Debugging Tools

1. Use your browser's developer tools
2. Use Node.js debugging tools
3. Use MongoDB Compass for database inspection

## Contributing

### Git Workflow

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write tests if applicable
5. Commit your changes
6. Push to your fork
7. Create a pull request

### Code Reviews

All code changes require review before merging.

### Commit Messages

Use clear, descriptive commit messages.

## Common Development Tasks

### Adding a New Model

1. Create a new file in `models/`
2. Define the Mongoose schema
3. Add indexes as needed
4. Export the model
5. Update the seed script if needed

### Adding a New API Route

1. Create a new file in `app/api/`
2. Implement the route handler
3. Add proper error handling
4. Add authentication if needed
5. Test the route

### Adding a New Page

1. Create a new file in `app/`
2. Implement the page component
3. Add appropriate styling
4. Test the page

## Troubleshooting

### Common Issues

1. **Module not found errors**
   - Check your imports
   - Run `npm install` to ensure all dependencies are installed

2. **TypeScript errors**
   - Check your types
   - Run `npm run lint` to see all errors

3. **Database connection errors**
   - Check your MONGODB_URI
   - Ensure your database is running

4. **Authentication errors**
   - Check your NEXTAUTH_SECRET
   - Verify your OAuth credentials

### Getting Help

1. Check the documentation
2. Review existing code
3. Ask team members for help
4. Consult external resources