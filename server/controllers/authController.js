const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || '716519888264-7iakag820s3shohgie4qi1tnonk63i18.apps.googleusercontent.com');

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// Removed manual register and login

/**
 * Authenticate with Google
 * POST /api/auth/google
 */
exports.googleLogin = async (req, res) => {
  try {
    const { token } = req.body;
    const clientId = process.env.GOOGLE_CLIENT_ID || '716519888264-7iakag820s3shohgie4qi1tnonk63i18.apps.googleusercontent.com';
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: clientId,
    });
    const { name, email, picture } = ticket.getPayload();

    let user = await User.findOne({ email });

    if (!user) {
      // Create user if they don't exist
      user = await User.create({
        name,
        email,
        password: Date.now().toString() // Dummy password for Google users
      });
    }

    res.json({
      success: true,
      data: {
        _id: user.id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id)
      }
    });
  } catch (error) {
    console.error("Google Auth Error:", error);
    res.status(401).json({ success: false, message: `Google authentication failed: ${error.message}` });
  }
};
