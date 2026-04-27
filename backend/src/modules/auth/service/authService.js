const { User } = require('../../../db/models');
const { generateTokens } = require('../../../utils/jwtUtils'); 
const logger = require('../../../config/logger');

class AuthService {
  static async register(userData) {
    try {
      const existingUser = await User.findOne({ email: userData.email });
      if (existingUser) throw new Error('User already exists');

      const user = new User(userData);
      await user.save();

      const tokens = generateTokens(user._id, user.email, user.role);
      logger.info(`User registered: ${user.email}`);
      return { success: true, user, tokens };
    } catch (error) {
      logger.error(`Reg error: ${error.message}`);
      throw error;
    }
  }

  static async login(email, password) {
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw new Error('Invalid credentials');
    }
    const tokens = generateTokens(user._id, user.email, user.role);
    user.refreshTokens.push(tokens.refreshToken);
    await user.save();
    return { success: true, user, tokens };
  }

  static async logout(userId, refreshToken) {
    const user = await User.findById(userId);
    if (user) {
      user.refreshTokens = user.refreshTokens.filter(token => token !== refreshToken);
      await user.save();
    }
    return { success: true };
  }

  static async getUserById(userId) {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }
      return user;
    } catch (error) {
      logger.error(`Auth getUserById error: ${error.message}`);
      throw error;
    }
  }
}

module.exports = AuthService;