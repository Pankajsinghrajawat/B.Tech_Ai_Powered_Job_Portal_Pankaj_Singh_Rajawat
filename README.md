# 🚀 AI-Powered Job Portal + Resume Analyzer

A full-stack, production-ready web application for job seekers and recruiters with advanced AI-powered resume analysis, recruitment automation, and comprehensive admin panel.

![Node.js](https://img.shields.io/badge/Node.js-18.x-green)
![React](https://img.shields.io/badge/React-18.x-blue)
![MongoDB](https://img.shields.io/badge/MongoDB-7.x-green)
![Docker](https://img.shields.io/badge/Docker-Enabled-blue)
![License](https://img.shields.io/badge/License-MIT-blue)

---

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Architecture](#architecture)
- [Deployment](#deployment)
- [Contributing](#contributing)

---

## ✨ Features

### 🧑‍💼 For Job Seekers
- ✅ User registration and profile management
- ✅ Resume upload (PDF/DOCX)
- ✅ AI-powered resume analysis with ATS scores
- ✅ Resume comparison with job descriptions
- ✅ Job search and filtering
- ✅ Apply for multiple jobs
- ✅ Track application status
- ✅ Resume improvement suggestions

### 💼 For Recruiters
- ✅ Post and manage job listings
- ✅ View applicants and applications
- ✅ ATS-based resume screening
- ✅ Skill matching analysis
- ✅ Application status tracking
- ✅ Analytics dashboard

### 🔐 For Admins
- ✅ User management (block/delete)
- ✅ Platform analytics and statistics
- ✅ Job posting monitoring
- ✅ Application tracking
- ✅ System health dashboard

---

## 🛠 Tech Stack

### Frontend
- **Framework**: React 18 with Vite
- **State Management**: Redux Toolkit
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Charts**: Recharts
- **Icons**: React Icons

### Backend
- **Runtime**: Node.js 18
- **Framework**: Express.js
- **Database**: MongoDB 7
- **Cache**: Redis
- **Authentication**: JWT (Bcrypt password hashing)
- **File Parsing**: PDF and DOCX parsers
- **NLP**: Natural language processing for skill extraction
- **Validation**: Joi
- **Logging**: Winston

### DevOps & Infrastructure
- **Containerization**: Docker & Docker Compose
- **Reverse Proxy**: Nginx
- **CI/CD**: GitHub Actions
- **Package Manager**: npm

---

## 📁 Project Structure

```
resume-analyzer/
├── frontend/                    # React application
│   ├── src/
│   │   ├── components/         # Reusable React components
│   │   ├── pages/              # Page components
│   │   ├── services/           # API client services
│   │   ├── store/              # Redux store configuration
│   │   ├── styles/             # Global styles
│   │   └── utils/              # Utility functions
│   └── package.json
│
├── backend/                     # Node.js API server
│   ├── src/
│   │   ├── modules/            # Feature modules
│   │   │   ├── auth/          # Authentication
│   │   │   ├── users/         # User management
│   │   │   ├── resumes/       # Resume handling
│   │   │   ├── analysis/      # AI analysis engine
│   │   │   ├── jobs/          # Job management
│   │   │   ├── applications/  # Application tracking
│   │   │   ├── admin/         # Admin features
│   │   │   └── reports/       # Reporting
│   │   ├── config/            # Configuration files
│   │   ├── db/               # Database models
│   │   ├── middlewares/       # Express middlewares
│   │   └── tests/            # Test files
│   ├── Dockerfile
│   └── package.json
│
├── infra/                       # Infrastructure
│   ├── docker/
│   │   └── docker-compose.yml  # Multi-container setup
│   └── nginx/
│       └── default.conf        # Nginx configuration
│
├── docs/                        # Documentation
│   ├── api/                    # API documentation
│   ├── architecture/           # System design
│   ├── srs/                    # Requirements
│   └── workflows/              # User flows
│
└── shared/                      # Shared utilities
    ├── constants/              # Shared constants
    ├── schemas/                # Data schemas
    ├── types/                  # TypeScript types
    └── utils/                  # Utility functions
```

---

## 🚀 Installation

### Prerequisites
- Node.js 18.x or higher
- MongoDB 7.x or higher
- Redis 7.x or higher
- Docker & Docker Compose (for containerized setup)
- npm or yarn package manager

### Local Development Setup

#### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/resume-analyzer.git
cd resume-analyzer
```

#### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

#### 3. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

#### 4. Configure Environment Variables

**Backend (.env)**
```bash
cd backend
cp .env.example .env
# Edit .env with your configuration
nano .env
```

Required environment variables:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/resume-analyzer
JWT_SECRET=your-secret-key
OPENAI_API_KEY=your-openai-key
CORS_ORIGIN=http://localhost:3000
```

**Frontend (.env)**
```bash
cd ../frontend
cat > .env.local << EOF
VITE_API_BASE_URL=http://localhost:5000/api
EOF
```

#### 5. Start Services

**Start MongoDB** (if not running via Docker)
```bash
# Using Docker
docker run -d -p 27017:27017 -e MONGO_INITDB_ROOT_USERNAME=admin -e MONGO_INITDB_ROOT_PASSWORD=password mongo:7
```

**Start Redis** (if not running via Docker)
```bash
# Using Docker
docker run -d -p 6379:6379 redis:7-alpine
```

**Start Backend Server**
```bash
cd backend
npm run dev
```

**Start Frontend Server** (in another terminal)
```bash
cd frontend
npm run dev
```

Visit **http://localhost:5173** for the frontend and **http://localhost:5000** for the backend API.

---

## 🐳 Docker Setup (Recommended)

### Start All Services
```bash
docker-compose -f infra/docker/docker-compose.yml up -d
```

### Stop All Services
```bash
docker-compose -f infra/docker/docker-compose.yml down
```

### View Logs
```bash
docker-compose -f infra/docker/docker-compose.yml logs -f
```

**Services Available:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- MongoDB: localhost:27017
- Redis: localhost:6379
- Nginx: http://localhost:80

---

## 📖 Usage

### User Roles

#### 1. Job Seeker
1. Register/Login
2. Upload resume
3. Get AI analysis with ATS score
4. Search and apply for jobs
5. Track application status

#### 2. Recruiter
1. Register as recruiter
2. Post job listings
3. Review applicants with ATS scores
4. Track applications
5. Update candidate status

#### 3. Admin
1. Login to admin panel
2. View system statistics
3. Manage users (block/delete)
4. Monitor platform activity
5. View analytics

---

## 📚 API Documentation

Complete API documentation is available in [docs/api/endpoints.md](docs/api/endpoints.md)

### Quick API Overview

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","email":"john@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'

# Upload Resume
curl -X POST http://localhost:5000/api/resumes/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "resume=@/path/to/resume.pdf"

# Search Jobs
curl -X GET "http://localhost:5000/api/jobs?search=developer&location=Remote"
```

---

## 🏗 Architecture

### System Design
See [docs/architecture/system-design.md](docs/architecture/system-design.md) for detailed architecture diagrams and design decisions.

### Data Models

#### User
```
- firstName, lastName
- email, password
- role: admin | recruiter | job_seeker
- profile fields (phone, bio, skills, location)
```

#### Resume
```
- fileName, fileType (pdf/docx)
- extractedText
- parsedData (name, email, skills, experience, education)
- analysis (atsScore, keywords, suggestions)
```

#### Job
```
- title, description, requirements
- location, jobType, experienceLevel
- salary, company
- recruiterId (reference)
```

#### Application
```
- jobId, resumeId, jobSeekerId
- status: applied | shortlisted | rejected | interviewed | offered | hired
- atsScore, matchPercentage
```

---

## ⚙️ Configuration

### Backend Configuration
```
PORT - Server port (default: 5000)
NODE_ENV - Environment (development/production)
MONGODB_URI - MongoDB connection string
JWT_SECRET - JWT signing key
CORS_ORIGIN - CORS allowed origin
MAX_FILE_SIZE - Max file upload size (bytes)
```

### Frontend Configuration
```
VITE_API_BASE_URL - Backend API base URL
VITE_APP_NAME - Application name
```

---

## 🧪 Testing

### Run Backend Tests
```bash
cd backend
npm run test
npm run test:watch
```

### Run Frontend Tests
```bash
cd frontend
npm run test
```

---

## 📊 Monitoring & Logging

### Backend Logs
- Location: `backend/logs/`
- Levels: info, error, warn
- Logger: Winston

### Docker Logs
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongo
```

---

## 🚀 Deployment

### Deploy with Docker
```bash
# Build images
docker-compose build

# Push to registry
docker tag resume-analyzer-backend your-registry/resume-analyzer-backend
docker push your-registry/resume-analyzer-backend

# Deploy to production
docker-compose -f docker-compose.yml up -d
```

### Environment-Specific Configuration
Update `.env` files for production before deployment.

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Authors

- **Your Name** - Initial work

---

## 🙏 Acknowledgments

- Thanks to all contributors
- Inspired by modern job portal platforms
- Built with ❤️ for the tech community

---

## 📞 Support

For support and questions:
- 📧 Email: support@resumeanalyzer.com
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/resume-analyzer/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/yourusername/resume-analyzer/discussions)

---

## 🗺️ Roadmap

- [ ] Mobile app (React Native)
- [ ] Email notifications
- [ ] Video interview integration
- [ ] AI recommendation engine
- [ ] Advanced analytics
- [ ] Multi-language support
- [ ] OAuth integrations (Google, LinkedIn)

---

**Made with ❤️ by the Resume Analyzer Team**
|   |-- uploads/
|   `-- scripts/
|
|-- shared/                      # Shared constants/types/schemas
|-- docs/                        # API, SRS, architecture, workflow docs
|-- infra/                       # Docker, nginx, monitoring
`-- .github/workflows/           # CI/CD pipeline
```

## Key Features Covered
- Resume upload (PDF/DOC/DOCX)
- Job description input (paste/upload)
- Resume text extraction/parsing
- AI matching score generation
- Skill-gap suggestions for improvement
- Authentication + user profile + history
- Admin/reporting modules
- Unit + integration + E2E test folders
- Deployment-ready infra layout

## Setup Flow (high-level)
1. Frontend sends resume + job description.
2. Backend parses file and extracts text.
3. Analysis module calls AI provider.
4. Score + suggestions saved in DB.
5. Frontend shows detailed analysis dashboard.

## Next Step
You can now ask me to generate:
- complete frontend boilerplate (React + routing + pages)
- complete backend boilerplate (Express + APIs)
- MongoDB models + API endpoints
- AI analysis service code
- JWT auth flow
