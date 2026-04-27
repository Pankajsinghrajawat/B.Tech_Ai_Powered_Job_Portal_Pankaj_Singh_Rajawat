const mongoose = require('mongoose');
const { env } = require('../src/config/env');
const InterviewQuestion = require('../src/modules/interview/model');
const User = require('../src/db/models/User');

const interviewQuestionsData = [
  // Junior Software Developer – Infosys
  {
    role: 'Junior Software Developer – Infosys',
    category: 'project',
    question: 'Describe a web page or small app you built using Python with HTML/CSS. What was your implementation approach?',
    tips: 'Talk about your development process, tools used, and any challenges you faced.'
  },
  {
    role: 'Junior Software Developer – Infosys',
    category: 'project',
    question: 'How did you use Git to manage your code while developing a feature or fixing a bug?',
    tips: 'Explain your commit strategy, branching workflow, and how you handled code reviews.'
  },
  {
    role: 'Junior Software Developer – Infosys',
    category: 'project',
    question: 'Walk me through a problem you solved in the frontend styling or layout and how you verified the fix.',
    tips: 'Describe the debugging process and testing approach you used.'
  },
  {
    role: 'Junior Software Developer – Infosys',
    category: 'skill',
    question: 'How do you structure a simple Python script to read data, process it, and return a result?',
    tips: 'Talk about functions, error handling, and code organization.'
  },
  {
    role: 'Junior Software Developer – Infosys',
    category: 'skill',
    question: 'What is the difference between HTML tags and CSS selectors, and when do you use each?',
    tips: 'Explain semantic HTML and CSS specificity.'
  },
  {
    role: 'Junior Software Developer – Infosys',
    category: 'skill',
    question: 'Explain how you resolve a Git merge conflict when two people modify the same file.',
    tips: 'Walk through the steps: identify conflicts, resolve manually, and commit.'
  },
  {
    role: 'Junior Software Developer – Infosys',
    category: 'scenario',
    question: 'A page layout breaks after adding a new CSS stylesheet. How would you debug it?',
    tips: 'Check CSS specificity, inspect elements, review the new CSS rules, and test in different browsers.'
  },
  {
    role: 'Junior Software Developer – Infosys',
    category: 'scenario',
    question: 'Your Python function returns correct results for most inputs but fails for one case. How do you isolate the issue?',
    tips: 'Use print() or debugger, test edge cases, add assertions, and write unit tests.'
  },
  {
    role: 'Junior Software Developer – Infosys',
    category: 'scenario',
    question: 'You need to work on the same branch with another developer. What Git workflow do you follow to avoid overwriting their changes?',
    tips: 'Discuss pull strategies, rebasing, communication, and code reviews.'
  },

  // Data Entry Analyst – TCS
  {
    role: 'Data Entry Analyst – TCS',
    category: 'project',
    question: 'Describe an Excel workbook you created to track repetitive data entry accurately.',
    tips: 'Mention data validation, formulas used, and accuracy measures.'
  },
  {
    role: 'Data Entry Analyst – TCS',
    category: 'project',
    question: 'How did you maintain speed and precision when entering a large volume of records?',
    tips: 'Talk about techniques like copy-paste optimization, shortcuts, and double-checking.'
  },
  {
    role: 'Data Entry Analyst – TCS',
    category: 'project',
    question: 'Tell me about a process improvement you introduced to reduce data entry errors.',
    tips: 'Discuss validation rules, templates, or automation you implemented.'
  },
  {
    role: 'Data Entry Analyst – TCS',
    category: 'skill',
    question: 'How do you use VLOOKUP or INDEX/MATCH to find matching values in Excel?',
    tips: 'Explain syntax and when to use each function.'
  },
  {
    role: 'Data Entry Analyst – TCS',
    category: 'skill',
    question: 'What practices help you maintain high typing accuracy during long data entry sessions?',
    tips: 'Mention breaks, focus techniques, and quality checks.'
  },
  {
    role: 'Data Entry Analyst – TCS',
    category: 'skill',
    question: 'How do you handle missing or inconsistent data while preparing a spreadsheet?',
    tips: 'Discuss validation, flagging issues, and documentation.'
  },
  {
    role: 'Data Entry Analyst – TCS',
    category: 'scenario',
    question: 'You receive a dataset with duplicate rows. How do you clean it before analysis?',
    tips: 'Use Excel\'s Remove Duplicates feature, sorting, or COUNTIF formulas.'
  },
  {
    role: 'Data Entry Analyst – TCS',
    category: 'scenario',
    question: 'A manager asks for a quick summary report from the spreadsheet. What steps do you take?',
    tips: 'Create pivot tables, use SUMIF/COUNTIF, format professionally.'
  },
  {
    role: 'Data Entry Analyst – TCS',
    category: 'scenario',
    question: 'You discover an error after the data is submitted. How do you correct it and prevent it from happening again?',
    tips: 'Report the error, implement validation rules, and document the lesson.'
  },

  // Python Developer – Razorpay
  {
    role: 'Python Developer – Razorpay',
    category: 'project',
    question: 'Describe a Django project where you built REST APIs and the endpoints you created.',
    tips: 'Explain the purpose of each endpoint, request/response structure.'
  },
  {
    role: 'Python Developer – Razorpay',
    category: 'project',
    question: 'How did you design models and serializers for that API?',
    tips: 'Discuss relationships, validation, and data transformation.'
  },
  {
    role: 'Python Developer – Razorpay',
    category: 'project',
    question: 'How did you handle authentication or permissions in your Django app?',
    tips: 'Talk about token-based auth, role-based access control, decorators.'
  },
  {
    role: 'Python Developer – Razorpay',
    category: 'skill',
    question: 'Explain the Django request-response cycle.',
    tips: 'Walk through middleware, routing, views, templates, response.'
  },
  {
    role: 'Python Developer – Razorpay',
    category: 'skill',
    question: 'How do you structure serializers for API response validation?',
    tips: 'Discuss nested serializers, custom validation, read_only fields.'
  },
  {
    role: 'Python Developer – Razorpay',
    category: 'skill',
    question: 'How do you test a REST endpoint in Django?',
    tips: 'Use Django TestCase, APIClient, mock data, assert status codes.'
  },
  {
    role: 'Python Developer – Razorpay',
    category: 'scenario',
    question: 'An API endpoint becomes slow under load. How do you diagnose it?',
    tips: 'Use Django Debug Toolbar, check database queries, add caching, optimize.'
  },
  {
    role: 'Python Developer – Razorpay',
    category: 'scenario',
    question: 'You need to add a new endpoint without breaking existing clients. What steps do you take?',
    tips: 'API versioning, backward compatibility, deprecation warnings.'
  },
  {
    role: 'Python Developer – Razorpay',
    category: 'scenario',
    question: 'A backend validation issue is saving bad data. How do you fix it?',
    tips: 'Add model validation, serializer validation, migration, data cleanup.'
  },

  // Full Stack Developer – Meesho
  {
    role: 'Full Stack Developer – Meesho',
    category: 'project',
    question: 'Describe a full-stack React + Node + MongoDB application you built.',
    tips: 'Explain the architecture, your role, and key features.'
  },
  {
    role: 'Full Stack Developer – Meesho',
    category: 'project',
    question: 'How did you manage state and API calls in the React frontend?',
    tips: 'Redux, hooks, Context API, error handling.'
  },
  {
    role: 'Full Stack Developer – Meesho',
    category: 'project',
    question: 'How did you model the data layer in MongoDB for that app?',
    tips: 'Schema design, relationships, indexing for performance.'
  },
  {
    role: 'Full Stack Developer – Meesho',
    category: 'skill',
    question: 'What is the difference between client-side and server-side routing?',
    tips: 'Discuss React Router vs Express routes, when to use each.'
  },
  {
    role: 'Full Stack Developer – Meesho',
    category: 'skill',
    question: 'How do you build a REST endpoint in Node?',
    tips: 'Express routing, request handling, response formats.'
  },
  {
    role: 'Full Stack Developer – Meesho',
    category: 'skill',
    question: 'How do you connect a React app to a MongoDB-backed backend?',
    tips: 'API calls via axios/fetch, CORS, authentication tokens.'
  },
  {
    role: 'Full Stack Developer – Meesho',
    category: 'scenario',
    question: 'Your React page loads slowly because of multiple API calls. How do you optimize it?',
    tips: 'Batching requests, caching, lazy loading, code splitting.'
  },
  {
    role: 'Full Stack Developer – Meesho',
    category: 'scenario',
    question: 'A MongoDB query returns too much data. What strategy do you use?',
    tips: 'Pagination, projection, aggregation pipeline, indexing.'
  },
  {
    role: 'Full Stack Developer – Meesho',
    category: 'scenario',
    question: 'A frontend form submits invalid data to the server. How do you prevent this?',
    tips: 'Client validation, server validation, error messages.'
  },

  // Senior Software Engineer – Google
  {
    role: 'Senior Software Engineer – Google',
    category: 'project',
    question: 'Describe a scalable system you designed or contributed to.',
    tips: 'Discuss architecture, trade-offs, lessons learned.'
  },
  {
    role: 'Senior Software Engineer – Google',
    category: 'project',
    question: 'How did you handle performance and reliability tradeoffs?',
    tips: 'Caching vs consistency, latency vs throughput, redundancy.'
  },
  {
    role: 'Senior Software Engineer – Google',
    category: 'project',
    question: 'Tell me about a technical decision that improved the architecture.',
    tips: 'Impact, reasoning, implementation.'
  },
  {
    role: 'Senior Software Engineer – Google',
    category: 'skill',
    question: 'Why is system design important for large applications?',
    tips: 'Scalability, maintainability, performance, cost.'
  },
  {
    role: 'Senior Software Engineer – Google',
    category: 'skill',
    question: 'How do you choose between synchronous and asynchronous communication?',
    tips: 'Use cases, trade-offs, message queues, event-driven.'
  },
  {
    role: 'Senior Software Engineer – Google',
    category: 'skill',
    question: 'What strategies do you use for load balancing and fault tolerance?',
    tips: 'Round-robin, consistent hashing, circuit breakers, retries.'
  },
  {
    role: 'Senior Software Engineer – Google',
    category: 'scenario',
    question: 'A service must support 10x user growth. How do you redesign it?',
    tips: 'Database optimization, caching, microservices, horizontal scaling.'
  },
  {
    role: 'Senior Software Engineer – Google',
    category: 'scenario',
    question: 'You discover a race condition in production. What is your plan?',
    tips: 'Diagnosis, reproduction, fix, testing, deployment safety.'
  },
  {
    role: 'Senior Software Engineer – Google',
    category: 'scenario',
    question: 'A team debates two architectures. How do you evaluate them?',
    tips: 'Pros/cons, complexity, maintainability, operational overhead.'
  }
];

async function seedInterviewQuestions() {
  try {
    // Connect to MongoDB
    await mongoose.connect(env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('✅ Connected to MongoDB');

    // Check if questions already exist
    const count = await InterviewQuestion.countDocuments();
    if (count > 0) {
      console.log(`⚠️  Database already has ${count} interview questions. Skipping seed.`);
      process.exit(0);
    }

    // Find admin user or use a default ID
    let adminUser = await User.findOne({ role: 'admin' });
    
    if (!adminUser) {
      console.log('⚠️  No admin user found. Creating default admin user...');
      adminUser = await User.findOne().sort({ createdAt: 1 }); // Get first user
      
      if (!adminUser) {
        console.log('❌ No users found in database. Please create a user first.');
        process.exit(1);
      }
    }

    // Insert interview questions
    const questionsWithAdmin = interviewQuestionsData.map(q => ({
      ...q,
      createdBy: adminUser._id,
      isActive: true
    }));

    const result = await InterviewQuestion.insertMany(questionsWithAdmin);
    console.log(`✅ Successfully seeded ${result.length} interview questions`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding interview questions:', error);
    process.exit(1);
  }
}

seedInterviewQuestions();
