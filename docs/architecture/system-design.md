# System Design Notes

## High-Level Components
- React client
- Express API
- AI provider layer (OpenAI/HF)
- MongoDB
- File storage for uploads

## Request Lifecycle
1. Upload resume
2. Extract text
3. Compare with JD
4. Generate score + feedback
5. Store result and return to UI
