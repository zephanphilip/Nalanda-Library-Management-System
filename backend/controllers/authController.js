const User = require('../models/User');
const { signAndEncrypt } = require('../utils/tokenUtil');
const { validateEmail } = require('../utils/validator');

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if(!name || !email || !password) return res.status(400).json({ message: 'name, email, password required' });
    if(!validateEmail(email)) return res.status(400).json({ message: 'invalid email' });
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });
    const user = new User({ name, email, password, role: role || 'Member' });
    await user.save();
    const token = signAndEncrypt({ id: user._id, role: user.role });
    res.status(201).json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if(!email || !password) return res.status(400).json({ message: 'email and password required' });
    const user = await User.findOne({ email });
    if(!user) return res.status(401).json({ message: 'Invalid credentials' });
    const match = await user.comparePassword(password);
    if(!match) return res.status(401).json({ message: 'Invalid credentials' });
    const token = signAndEncrypt({ id: user._id, role: user.role });
    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
