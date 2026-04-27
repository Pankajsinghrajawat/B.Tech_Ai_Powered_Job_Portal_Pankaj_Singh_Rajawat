# Resume Analyzer - Complete API Documentation

## Base URL
```
Development: http://localhost:5000/api
Production: https://api.resumeanalyzer.com/api
```

## Table of Contents
1. [Authentication](#authentication)
2. [Users](#users)
3. [Resumes](#resumes)
4. [Analysis](#analysis)
5. [Jobs](#jobs)
6. [Applications](#applications)
7. [Admin](#admin)
8. [Reports](#reports)

---

## Authentication

### Register
**POST** `/api/auth/register`
- Public endpoint
- Creates new user account
- Returns JWT token and refresh token

### Login
**POST** `/api/auth/login`
- Public endpoint
- Validates credentials
- Returns JWT token and refresh token

### Refresh Token
**POST** `/api/auth/refresh-token`
- Public endpoint
- Generate new access token using refresh token

### Logout
**POST** `/api/auth/logout`
- Protected endpoint
- Invalidates session

### Get Current User
**GET** `/api/auth/me`
- Protected endpoint
- Returns logged-in user details

---

## Users

### Get User
**GET** `/api/users/:id`
- Protected endpoint
- Returns user profile

### Update User
**PUT** `/api/users/:id`
- Protected endpoint
- Update user profile

### Delete User
**DELETE** `/api/users/:id`
- Protected endpoint
- Admin only

### Get All Users
**GET** `/api/users?page=1&limit=10`
- Protected endpoint
- Admin only

### Block User
**PUT** `/api/users/:id/block`
- Protected endpoint
- Admin only

### Unblock User
**PUT** `/api/users/:id/unblock`
- Protected endpoint
- Admin only

---

## Resumes

### Upload Resume
**POST** `/api/resumes/upload`
- Protected endpoint
- Multipart form data
- Accepts PDF and DOCX files
- Returns resume ID

### Get User Resumes
**GET** `/api/resumes?page=1&limit=10`
- Protected endpoint
- Returns user's resumes with pagination

### Get Resume
**GET** `/api/resumes/:id`
- Protected endpoint
- Returns full resume details

### Get Resume Text
**GET** `/api/resumes/:id/text`
- Protected endpoint
- Returns extracted text and parsed data

### Delete Resume
**DELETE** `/api/resumes/:id`
- Protected endpoint
- Soft delete

---

## Analysis

### Analyze Resume
**POST** `/api/analysis/analyze`
- Protected endpoint
- Analyzes resume using NLP
- Generates ATS score

### Compare Resume with Job
**POST** `/api/analysis/compare`
- Protected endpoint
- Compares resume against job description
- Returns skill match percentage

### Get Analysis History
**GET** `/api/analysis/:resumeId`
- Protected endpoint
- Returns analysis results

---

## Jobs

### Create Job
**POST** `/api/jobs`
- Protected endpoint
- Recruiter and Admin only
- Creates new job posting

### Get All Jobs
**GET** `/api/jobs?page=1&limit=10&location=&jobType=&search=`
- Public endpoint
- Returns open job listings
- Supports filtering and pagination

### Get Job
**GET** `/api/jobs/:id`
- Public endpoint
- Returns job details

### Update Job
**PUT** `/api/jobs/:id`
- Protected endpoint
- Recruiter and Admin only

### Delete Job
**DELETE** `/api/jobs/:id`
- Protected endpoint
- Recruiter and Admin only

### Get Recruiter Jobs
**GET** `/api/jobs/recruiter/jobs?page=1&limit=10`
- Protected endpoint
- Recruiter and Admin only
- Returns recruiter's job posts

---

## Applications

### Apply for Job
**POST** `/api/applications`
- Protected endpoint
- Job seeker only
- Requires resume ID

### Get Applications
**GET** `/api/applications?page=1&limit=10`
- Protected endpoint
- Returns role-based applications

### Get Application
**GET** `/api/applications/:id`
- Protected endpoint
- Returns application details

### Update Application Status
**PUT** `/api/applications/:id/status`
- Protected endpoint
- Recruiter and Admin only
- Statuses: applied, shortlisted, rejected, interviewed, offered, hired

### Withdraw Application
**DELETE** `/api/applications/:id`
- Protected endpoint
- Job seeker only

### Get Job Applications
**GET** `/api/applications/job/:jobId?page=1&limit=10`
- Protected endpoint
- Recruiter and Admin only

---

## Admin

### Get Dashboard
**GET** `/api/admin/dashboard`
- Protected endpoint
- Admin only
- Returns system statistics

### Get All Users
**GET** `/api/admin/users?page=1&limit=10`
- Protected endpoint
- Admin only

### Block User
**PUT** `/api/admin/users/:userId/block`
- Protected endpoint
- Admin only

### Delete User
**DELETE** `/api/admin/users/:userId`
- Protected endpoint
- Admin only

### Get User Activity
**GET** `/api/admin/users/:userId/activity`
- Protected endpoint
- Admin only

### Get All Jobs
**GET** `/api/admin/jobs?page=1&limit=10`
- Protected endpoint
- Admin only

### Get All Applications
**GET** `/api/admin/applications?page=1&limit=10`
- Protected endpoint
- Admin only

---

## Reports

### User Report
**GET** `/api/reports/user/:userId`
- Protected endpoint

### Job Report
**GET** `/api/reports/job/:jobId`
- Protected endpoint
- Recruiter and Admin only

### Analytics
**GET** `/api/reports/analytics`
- Protected endpoint
- Admin only

---

## Status Codes

- `200` - OK
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Server Error

---

## Authentication Header

```
Authorization: Bearer <your_jwt_token>
```

---

## Example Request

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

---

## Support

For API support and questions, please refer to the main documentation or contact the development team.
