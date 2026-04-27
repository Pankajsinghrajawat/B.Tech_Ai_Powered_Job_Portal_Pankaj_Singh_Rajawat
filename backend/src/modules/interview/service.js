const InterviewQuestion = require('./model');

class InterviewQuestionService {

  // Get all questions (public/admin)
  async getAllQuestions(filters = {}, page = 1, limit = 50) {
    const query = {};
    if (filters.category) query.category = filters.category;
    if (filters.difficulty) query.difficulty = filters.difficulty;
    if (typeof filters.isActive === 'boolean') query.isActive = filters.isActive;
    
    // Add regex search for broader matching without relying on text indexes
    if (filters.search) {
      query.$or = [
        { title: { $regex: filters.search, $options: 'i' } },
        { question: { $regex: filters.search, $options: 'i' } },
        { tags: { $regex: filters.search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;

    const [questions, total] = await Promise.all([
      InterviewQuestion.find(query)
        .populate('createdBy', 'firstName lastName email')
        .populate('updatedBy', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      InterviewQuestion.countDocuments(query)
    ]);

    return {
      data: questions,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  // Get single question
  async getQuestionById(questionId) {
    return await InterviewQuestion.findById(questionId)
      .populate('createdBy', 'firstName lastName email')
      .populate('updatedBy', 'firstName lastName email');
  }

  // Create question
  async createQuestion(data, userId) {
    const question = new InterviewQuestion({
      ...data,
      createdBy: userId
    });
    await question.save();
    return (await question.populate('createdBy', 'firstName lastName email')).toObject();
  }

  // Update question
  async updateQuestion(questionId, data, userId) {
    const question = await InterviewQuestion.findByIdAndUpdate(
      questionId,
      { ...data, updatedBy: userId },
      { new: true, runValidators: true }
    )
      .populate('createdBy', 'firstName lastName email')
      .populate('updatedBy', 'firstName lastName email');

    return question;
  }

  // Delete question
  async deleteQuestion(questionId) {
    return await InterviewQuestion.findByIdAndDelete(questionId);
  }

  // Soft delete (deactivate)
  async deactivateQuestion(questionId, userId) {
    return await InterviewQuestion.findByIdAndUpdate(
      questionId,
      { isActive: false, updatedBy: userId },
      { new: true }
    );
  }

  // Activate question
  async activateQuestion(questionId, userId) {
    return await InterviewQuestion.findByIdAndUpdate(
      questionId,
      { isActive: true, updatedBy: userId },
      { new: true }
    );
  }

  // Bulk create initial questions
  async seedQuestions(questions, userId) {
    return await InterviewQuestion.insertMany(
      questions.map(q => ({
        ...q,
        createdBy: userId
      }))
    );
  }
}

module.exports = new InterviewQuestionService();
