# JobSeeker - Professional Job Search Application

A modern, responsive job search web application built with vanilla HTML, CSS, and JavaScript.

## Features

### 1. Authentication System
- **Login Page**: Clean form with email/password validation
- **Registration Page**: Secure signup with password confirmation
- **Form Validation**: Real-time error messages and input validation
- **Session Management**: LocalStorage-based authentication
- **Smooth Transitions**: Animated form switching

### 2. Jobs Listing Page
- **Advanced Search**: Real-time job title and keyword search
- **Smart Filters**:
  - Category (Technology, Marketing, Finance, Healthcare, Design, Sales, Education)
  - Location (Remote, New York, San Francisco, Austin, Seattle, Boston, Chicago)
  - Job Type (Full-time, Part-time, Contract, Remote)
  - Experience Level (Entry, Mid, Senior)
- **Active Filter Chips**: Visual representation of applied filters
- **Sort Options**: Recent, Relevant, Salary (High to Low, Low to High)
- **Job Cards**: Beautiful cards with hover effects
- **Favorites System**: Save jobs with heart icon
- **Loading Skeletons**: Smooth loading experience

### 3. Job Details Page
- **Comprehensive Information**:
  - Full job description
  - Detailed requirements list
  - Benefits package
  - Company information
- **Interactive Features**:
  - Quick Apply button with loading state
  - Favorite/Unfavorite functionality
  - Job highlights sidebar
- **Similar Jobs Slider**:
  - Horizontal scrollable slider
  - Auto-scroll with pause on hover
  - Previous/Next navigation
  - Responsive layout

### 4. Design Features
- **Color Scheme**: Professional blue (#4A90E2) and mint green (#5CDEC0)
- **Typography**: Clean Inter font family
- **Animations**:
  - Smooth page transitions
  - Fade-in effects for content
  - Hover animations on cards and buttons
  - Loading state animations
- **Responsive Design**: Mobile-first approach with breakpoints
- **Micro-interactions**: Button states, form feedback, toast notifications

## Project Structure

```
job/
├── index.html              # Login/Register page
├── jobs.html              # Jobs listing page
├── job-detail.html        # Individual job details page
├── css/
│   └── style.css          # All styling and animations
├── js/
│   ├── auth.js            # Authentication logic
│   ├── jobs.js            # Jobs listing and filtering
│   └── job-detail.js      # Job details and slider
└── README.md              # Documentation
```

## Getting Started

1. **Open the Application**:
   - Simply open `index.html` in a web browser
   - No build process or server required

2. **Create an Account**:
   - Click "Create one" on the login page
   - Fill in your name, email, and password
   - Submit to create your account

3. **Login**:
   - Use your registered credentials
   - Or use any email/password if you've registered

4. **Browse Jobs**:
   - Use the search bar to find jobs by title or keywords
   - Apply filters to narrow down results
   - Click on any job card to view details
   - Click the heart icon to save favorites

5. **View Job Details**:
   - See full job information and requirements
   - Apply directly from the detail page
   - Explore similar jobs in the slider below

## Mock Data

The application includes 30 sample job listings across various:
- **Categories**: Technology, Marketing, Finance, Healthcare, Design, Sales, Education
- **Locations**: Major US cities and Remote positions
- **Experience Levels**: Entry, Mid, and Senior
- **Job Types**: Full-time, Part-time, Contract, Remote

## Key Technologies

- **HTML5**: Semantic markup
- **CSS3**: Modern styling with:
  - Flexbox and Grid layouts
  - CSS animations and transitions
  - Custom properties (CSS variables)
  - Media queries for responsiveness
- **Vanilla JavaScript**: No frameworks, pure JS with:
  - DOM manipulation
  - Event handling
  - LocalStorage API
  - Array methods for filtering and sorting

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Features Implementation Details

### Authentication
- Mock authentication using LocalStorage
- Password validation (minimum 8 characters for registration)
- Email format validation
- "Remember me" functionality
- Form error handling with helpful messages

### Job Filtering
- Real-time search across title, company, and description
- Multi-criteria filtering
- Dynamic filter chips showing active filters
- Clear all filters option
- Results count display

### Favorites System
- Persistent across sessions using LocalStorage
- Visual feedback with heart icon animation
- Toast notifications for user actions

### Similar Jobs Algorithm
- Matches jobs by category or location
- Displays up to 6 similar positions
- Auto-scrolling slider with manual controls
- Responsive card layout

### Toast Notifications
- Success and error states
- Auto-dismiss after 3 seconds
- Smooth slide-in animation
- Positioned at bottom-right (mobile-friendly)

## Customization

### Colors
Edit CSS variables in `style.css`:
```css
:root {
    --primary: #4A90E2;
    --secondary: #5CDEC0;
    --success: #52C41A;
    /* ... more colors */
}
```

### Job Data
Modify the `jobs` array in `js/jobs.js` to add/edit job listings.

### Animation Speed
Adjust transition variables:
```css
--transition-fast: 150ms ease-in-out;
--transition-base: 250ms ease-in-out;
--transition-slow: 400ms ease-in-out;
```

## Future Enhancements

Potential features to add:
- Backend API integration
- Advanced search with more filters
- Job application tracking
- Email notifications
- Resume upload functionality
- Employer dashboard
- Social sharing
- Saved searches

## License

This project is open source and available for educational purposes.

## Contact

For questions or suggestions, please create an issue in the repository.

---

**Built with ❤️ using vanilla HTML, CSS, and JavaScript**
