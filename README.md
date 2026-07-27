# Air-Gapped AI Platform

A modern, secure AI platform built with React, Django, and PostgreSQL, designed for air-gapped environments with comprehensive chat, project management, and file handling capabilities.

## 🚀 Features

- **Real-time Chat Interface**: WebSocket-powered chat with AI assistant
- **Project Management**: Create, manage, and collaborate on projects
- **File Management**: Upload, organize, and share files securely
- **User Management**: Complete authentication and user profile system
- **Dark/Light Theme**: Modern UI with theme switching
- **Responsive Design**: Works seamlessly across all devices
- **Security Focused**: Built with security best practices for air-gapped environments

## 🏗️ Architecture

- **Frontend**: React 18 with Tailwind CSS
- **Backend**: Django 4.2 with Django REST Framework
- **Database**: PostgreSQL 15
- **Real-time**: WebSockets with Django Channels
- **Caching**: Redis
- **Containerization**: Docker & Docker Compose

## 📋 Prerequisites

- Docker and Docker Compose
- Git

## 🚀 Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-platform
   ```

2. **Start the application**
   ```bash
   docker-compose up -d
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - Admin Panel: http://localhost:8000/admin

4. **Create a superuser (optional)**
   ```bash
   docker-compose exec backend python manage.py createsuperuser
   ```

## 🔧 Development Setup

### Backend Development

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. **Run migrations**
   ```bash
   python manage.py migrate
   ```

6. **Start development server**
   ```bash
   python manage.py runserver
   ```

### Frontend Development

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm start
   ```

## 🐳 Docker Services

The application consists of the following services:

- **frontend**: React development server (Port 3000)
- **backend**: Django application (Port 8000)
- **db**: PostgreSQL database (Port 5432)
- **redis**: Redis cache and message broker (Port 6379)

## 📁 Project Structure

```
ai-platform/
├── backend/                 # Django backend
│   ├── ai_platform/        # Django project settings
│   ├── apps/               # Django applications
│   │   ├── accounts/       # User management
│   │   ├── chat/           # Chat system
│   │   ├── projects/       # Project management
│   │   ├── files/          # File management
│   │   └── dashboard/      # Dashboard analytics
│   ├── requirements.txt    # Python dependencies
│   └── Dockerfile         # Backend container
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts
│   │   ├── services/       # API services
│   │   └── App.js         # Main app component
│   ├── package.json       # Node dependencies
│   └── Dockerfile         # Frontend container
├── docker-compose.yml     # Docker orchestration
└── README.md             # This file
```

## 🔐 Environment Variables

### Backend (.env)

```env
DEBUG=True
SECRET_KEY=your-secret-key-here
DATABASE_URL=postgresql://ai_user:ai_password_2024@db:5432/ai_platform
REDIS_URL=redis://redis:6379/0
ALLOWED_HOSTS=localhost,127.0.0.1,backend
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

### Frontend (.env)

```env
REACT_APP_API_URL=http://localhost:8000
REACT_APP_WS_URL=ws://localhost:8000
```

## 🗄️ Database Schema

### Key Models

- **User**: Custom user model with profile information
- **ChatSession**: Chat conversations
- **ChatMessage**: Individual messages in chats
- **Project**: Project management
- **FileUpload**: File storage and management
- **UserSession**: Session tracking for security

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register/` - User registration
- `POST /api/auth/login/` - User login
- `POST /api/auth/logout/` - User logout
- `GET /api/auth/profile/` - Get user profile
- `PATCH /api/auth/update/` - Update user profile

### Chat
- `GET /api/chat/sessions/` - List chat sessions
- `POST /api/chat/sessions/` - Create new chat session
- `GET /api/chat/sessions/{id}/` - Get chat session details
- `GET /api/chat/sessions/{id}/messages/` - Get chat messages
- `POST /api/chat/sessions/{id}/messages/` - Send message

### Projects
- `GET /api/projects/` - List projects
- `POST /api/projects/` - Create project
- `GET /api/projects/{id}/` - Get project details
- `PATCH /api/projects/{id}/` - Update project

### Files
- `GET /api/files/` - List files
- `POST /api/files/` - Upload file
- `GET /api/files/{id}/` - Get file details
- `DELETE /api/files/{id}/` - Delete file

## 🧪 Testing

### Backend Tests
```bash
cd backend
python manage.py test
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 🚀 Deployment

### Production Deployment

1. **Update environment variables for production**
   ```bash
   # Set DEBUG=False
   # Use strong SECRET_KEY
   # Configure proper database credentials
   # Set up proper CORS origins
   ```

2. **Build and deploy**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

### Air-Gapped Deployment

1. **Export Docker images**
   ```bash
   docker save ai-platform-frontend ai-platform-backend postgres:15-alpine redis:7-alpine > ai-platform-images.tar
   ```

2. **Transfer to air-gapped environment**
   ```bash
   # Copy the tar file and docker-compose.yml
   ```

3. **Load and run**
   ```bash
   docker load < ai-platform-images.tar
   docker-compose up -d
   ```

## 🔒 Security Features

- JWT-based authentication
- Session management and tracking
- Login attempt monitoring
- CORS protection
- SQL injection protection
- XSS protection
- CSRF protection
- File upload validation
- Secure password requirements

## 📊 Monitoring and Logging

- Django logging configuration
- User activity tracking
- Login attempt monitoring
- Chat analytics
- File upload tracking

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

## 🔄 Updates and Maintenance

### Regular Maintenance Tasks

1. **Update dependencies**
   ```bash
   # Backend
   pip-compile requirements.in
   
   # Frontend
   npm update
   ```

2. **Database migrations**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

3. **Clear cache**
   ```bash
   python manage.py clear_cache
   ```

## 📈 Performance Optimization

- Database indexing
- Query optimization
- Caching strategies
- Static file optimization
- Image compression
- Lazy loading

---

Built with ❤️ for secure AI collaboration in air-gapped environments.

