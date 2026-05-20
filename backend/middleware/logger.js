const postSuccessLogger = (req, res, next) => {
  res.on('finish', () => {
    // Intercept successful POST requests (status code 200-299)
    if (req.method === 'POST' && res.statusCode >= 200 && res.statusCode < 300) {
      const timestamp = new Date().toISOString();
      const userId = req.session && req.session.userId ? req.session.userId : 'N/A';
      console.log(`[${timestamp}] SUCCESSFUL POST request to ${req.originalUrl} by User ID: ${userId}`);
    }
  });
  next();
};

module.exports = postSuccessLogger;
