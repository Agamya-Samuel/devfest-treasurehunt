# Style Guide

## Overview

This document outlines the coding standards, design principles, and best practices for the DevFest Treasure Hunt project. Following these guidelines ensures consistency, maintainability, and quality across the codebase.

## Code Style

### TypeScript/JavaScript

#### Formatting

- **Indentation**: 2 spaces (no tabs)
- **Line Length**: Maximum 100 characters per line
- **Semicolons**: Always use semicolons
- **Quotes**: Use double quotes for strings
- **Trailing Commas**: Use trailing commas in multi-line objects and arrays

#### Naming Conventions

- **Variables**: camelCase (`userName`, `isLoggedIn`)
- **Functions**: camelCase (`getUserData`, `calculateDistance`)
- **Classes**: PascalCase (`UserService`, `QRCodeGenerator`)
- **Interfaces**: PascalCase with `I` prefix (`IUser`, `IQRCode`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_RETRY_ATTEMPTS`, `API_BASE_URL`)
- **Enums**: PascalCase (`UserRole`, `SubmissionStatus`)

#### Type Safety

- **Explicit Types**: Always define types for variables, parameters, and return values
- **Interfaces**: Use interfaces for object structures
- **Enums**: Use enums for fixed sets of values
- **Generics**: Use generics for reusable, type-safe functions
- **Null Checks**: Always check for null/undefined values

#### Comments

- **JSDoc**: Use JSDoc for function and class documentation
- **Inline Comments**: Use sparingly for complex logic
- **TODO Comments**: Include issue reference when possible
- **Block Comments**: Use for multi-line explanations

```typescript
/**
 * Calculates the distance between two geographical points
 * @param lat1 Latitude of point 1
 * @param lon1 Longitude of point 1
 * @param lat2 Latitude of point 2
 * @param lon2 Longitude of point 2
 * @returns Distance in meters
 */
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  // Implementation here
}
```

### React/Next.js

#### Component Structure

- **Functional Components**: Use functional components with hooks
- **Props Interface**: Define interface for component props
- **Default Exports**: Use default exports for pages and main components
- **Named Exports**: Use named exports for utility components

```typescript
interface UserCardProps {
  user: IUser;
  onEdit: () => void;
}

export default function UserCard({ user, onEdit }: UserCardProps) {
  return (
    <div className="user-card">
      <h3>{user.name}</h3>
      <button onClick={onEdit}>Edit</button>
    </div>
  );
}
```

#### Hooks

- **useState**: For component state management
- **useEffect**: For side effects and lifecycle events
- **useCallback**: For memoized callbacks
- **useMemo**: For memoized values
- **Custom Hooks**: Extract reusable logic into custom hooks

#### File Organization

- **Component Files**: One main component per file
- **Utility Files**: Group related utilities in separate files
- **Test Files**: Co-locate test files with implementation
- **Story Files**: Include Storybook stories for UI components

### CSS/Tailwind

#### Class Naming

- **BEM Convention**: Use BEM for complex components
- **Descriptive Names**: Use descriptive, meaningful class names
- **State Classes**: Use `is-` or `has-` prefixes for state classes
- **Component Classes**: Use component name as base class

#### Tailwind Usage

- **Utility Classes**: Use Tailwind utility classes primarily
- **Custom Classes**: Use custom CSS only when necessary
- **Responsive Design**: Use Tailwind's responsive prefixes
- **Dark Mode**: Implement dark mode variants

```jsx
<div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
  <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Title</h2>
  <p className="text-gray-600 dark:text-gray-300 mt-2">Content</p>
</div>
```

### API Routes

#### Route Structure

- **RESTful Design**: Follow REST conventions
- **Consistent Naming**: Use consistent endpoint naming
- **HTTP Methods**: Use appropriate HTTP methods
- **Status Codes**: Return appropriate HTTP status codes

#### Error Handling

- **Consistent Format**: Use consistent error response format
- **Meaningful Messages**: Provide clear error messages
- **Error Logging**: Log errors appropriately
- **Security**: Don't expose sensitive information

```typescript
// Success response
{
  "data": {
    "user": {
      "id": "123",
      "name": "John Doe"
    }
  }
}

// Error response
{
  "error": {
    "code": "USER_NOT_FOUND",
    "message": "User with ID 123 not found",
    "details": {
      "userId": "123"
    }
  }
}
```

## Database Design

### Mongoose Schemas

#### Schema Definition

- **Explicit Types**: Define all field types explicitly
- **Required Fields**: Mark required fields appropriately
- **Indexes**: Add indexes for frequently queried fields
- **Validation**: Implement schema validation

```typescript
const UserSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  role: { 
    type: String, 
    required: true, 
    enum: ['student', 'event_admin', 'super_admin'] 
  }
}, {
  timestamps: true
});
```

#### Relationships

- **References**: Use references for relationships
- **Population**: Use population for related data
- **Virtuals**: Use virtuals for computed properties
- **Middleware**: Use middleware for pre/post operations

### Query Optimization

- **Indexes**: Create appropriate indexes
- **Projections**: Use projections to limit returned fields
- **Pagination**: Implement pagination for large datasets
- **Aggregation**: Use aggregation for complex queries

## Testing

### Test Structure

#### Unit Tests

- **One Assertion Per Test**: Focus on single behavior
- **Descriptive Names**: Use descriptive test names
- **Setup/Teardown**: Use beforeEach/afterEach for setup
- **Mocking**: Mock external dependencies

```typescript
describe('calculateDistance', () => {
  it('should calculate correct distance between two points', () => {
    const distance = calculateDistance(0, 0, 0, 0);
    expect(distance).toBe(0);
  });
});
```

#### Integration Tests

- **Real Dependencies**: Test with real dependencies when possible
- **Database Tests**: Test database operations
- **API Tests**: Test API endpoints
- **Authentication Tests**: Test authentication flows

#### End-to-End Tests

- **User Flows**: Test complete user workflows
- **Browser Testing**: Test in real browsers
- **Data Setup**: Set up test data appropriately
- **Cleanup**: Clean up test data after tests

### Test Coverage

- **Target**: 80%+ test coverage
- **Critical Paths**: 100% coverage for critical paths
- **Edge Cases**: Test edge cases and error conditions
- **Regression**: Prevent regression with tests

## Documentation

### Code Documentation

#### JSDoc Comments

- **All Functions**: Document all public functions
- **Parameters**: Document all parameters
- **Return Values**: Document return values
- **Examples**: Include usage examples

#### README Files

- **Project Overview**: Clear project description
- **Installation**: Detailed installation instructions
- **Usage**: Usage examples and instructions
- **Contributing**: Contribution guidelines

### API Documentation

- **Endpoint Documentation**: Document all API endpoints
- **Request/Response**: Show request/response examples
- **Authentication**: Document authentication requirements
- **Error Codes**: List possible error responses

## Security

### Input Validation

- **Sanitization**: Sanitize all user inputs
- **Validation**: Validate input formats and ranges
- **Type Checking**: Check input types
- **Length Limits**: Implement length limits

### Authentication

- **Secure Storage**: Store passwords securely
- **Session Management**: Proper session handling
- **Token Security**: Secure token generation and storage
- **Rate Limiting**: Implement rate limiting

### Data Protection

- **Encryption**: Encrypt sensitive data
- **Access Control**: Implement proper access controls
- **Audit Logging**: Log security-relevant events
- **Data Minimization**: Collect only necessary data

## Performance

### Optimization Techniques

- **Caching**: Implement appropriate caching strategies
- **Database Indexes**: Use indexes for performance
- **Lazy Loading**: Implement lazy loading for components
- **Code Splitting**: Split code for faster loading

### Monitoring

- **Performance Metrics**: Track key performance metrics
- **Error Rates**: Monitor error rates
- **Response Times**: Track API response times
- **Resource Usage**: Monitor resource consumption

## Accessibility

### WCAG Compliance

- **Contrast Ratios**: Ensure proper color contrast
- **Keyboard Navigation**: Support keyboard navigation
- **Screen Reader**: Support screen readers
- **ARIA Labels**: Use appropriate ARIA attributes

### Responsive Design

- **Mobile First**: Design for mobile first
- **Flexible Layouts**: Use flexible layouts
- **Touch Targets**: Ensure adequate touch targets
- **Performance**: Optimize for mobile performance

## Internationalization

### Localization

- **Text Externalization**: Externalize all user-facing text
- **Pluralization**: Handle plural forms correctly
- **Date/Time**: Use locale-aware formatting
- **RTL Support**: Support right-to-left languages

## File Organization

### Directory Structure

```
app/                 # Next.js app directory
├── api/             # API routes
├── auth/            # Authentication pages
├── qr/              # QR code pages
├── admin/           # Admin dashboard
├── layout.tsx       # Root layout
└── page.tsx         # Home page
models/              # Database models
lib/                 # Utility libraries
utils/               # Helper functions
config/              # Configuration files
docs/                # Documentation
scripts/             # Utility scripts
public/              # Static assets
typings/             # TypeScript declarations
__tests__/           # Test files
.github/             # GitHub configuration
```

### Naming Conventions

- **Files**: Use kebab-case for file names
- **Directories**: Use kebab-case for directory names
- **Components**: Use PascalCase for React components
- **Utilities**: Use camelCase for utility functions

## Best Practices

### Error Handling

- **Try/Catch**: Use try/catch for error handling
- **Error Boundaries**: Implement React error boundaries
- **Logging**: Log errors appropriately
- **User Feedback**: Provide user-friendly error messages

### Performance

- **Bundle Optimization**: Optimize bundle sizes
- **Image Optimization**: Optimize images
- **Lazy Loading**: Implement lazy loading
- **Caching**: Use appropriate caching strategies

### Maintainability

- **Modularity**: Keep code modular
- **Reusability**: Write reusable components
- **Simplicity**: Keep code simple and clear
- **Documentation**: Document complex logic

## Tools and Configuration

### Linting

- **ESLint**: Use ESLint for code quality
- **Prettier**: Use Prettier for code formatting
- **TypeScript**: Use TypeScript for type checking
- **Stylelint**: Use Stylelint for CSS linting

### Configuration Files

- **.eslintrc**: ESLint configuration
- **.prettierrc**: Prettier configuration
- **tsconfig.json**: TypeScript configuration
- **tailwind.config.js**: Tailwind CSS configuration

## Conclusion

Following this style guide ensures consistency and quality across the DevFest Treasure Hunt codebase. All contributors should familiarize themselves with these guidelines and follow them when contributing to the project. Regular reviews and updates to this guide will help maintain its relevance and effectiveness.