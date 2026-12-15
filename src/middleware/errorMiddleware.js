function handleNotFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Endpoint not found: ${req.method} ${req.originalUrl}`
  });
}

function handleServerError(err, req, res, _next) {
  console.error(err.stack || err.message);

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Malformed JSON payload in request body."
    });
  }

  if (err.name === "ValidationError") {
    const details = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: details.join(" ")
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: `Invalid value provided for field '${err.path}'.`
    });
  }

  const code = err.statusCode || err.status || 500;
  const errorMessage =
    code >= 500 ? "An unexpected server error occurred." : err.message;

  res.status(code).json({
    success: false,
    message: errorMessage
  });
}

module.exports = {
  handleNotFound,
  handleServerError
};
