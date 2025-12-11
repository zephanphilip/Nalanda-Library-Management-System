const validateEmail = (email) => {
  return /\S+@\S+\.\S+/.test(String(email).toLowerCase());
};

module.exports = { validateEmail };
