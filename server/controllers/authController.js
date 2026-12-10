const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getJwtSecret } = require('../middleware/auth');

function signToken(userId) {
  return jwt.sign({ id: userId }, getJwtSecret(), { expiresIn: '7d' });
}

function sanitizeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    likedSongs: (user.likedSongs || []).map((id) => id.toString()),
    followedArtists: user.followedArtists || [],
    createdAt: user.createdAt,
  };
}

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail }).lean();
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
        data: null,
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    const token = signToken(user._id);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: {
        token,
        user: sanitizeUser(user),
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        data: null,
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        data: null,
      });
    }

    const token = signToken(user._id);

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      data: {
        token,
        user: sanitizeUser(user),
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function getMe(req, res, next) {
  try {
    return res.status(200).json({
      success: true,
      message: 'User profile retrieved',
      data: {
        user: sanitizeUser(req.user),
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function toggleFollowArtist(req, res, next) {
  try {
    const artistName = (req.body.artist || '').trim();
    if (!artistName) {
      return res.status(400).json({
        success: false,
        message: 'Artist name is required',
        data: null,
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        data: null,
      });
    }

    const existingIndex = (user.followedArtists || []).findIndex(
      (a) => a.toLowerCase() === artistName.toLowerCase()
    );

    let following;
    if (existingIndex >= 0) {
      user.followedArtists.splice(existingIndex, 1);
      following = false;
    } else {
      user.followedArtists.push(artistName);
      following = true;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: following ? `Following ${artistName}` : `Unfollowed ${artistName}`,
      data: {
        following,
        followedArtists: user.followedArtists,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { register, login, getMe, toggleFollowArtist };
