export const adminOnly = (req, res, next) => {
  if (req.user.role !== "IT_ADMIN") {
    return res.status(403).json({ message: "Access denied: Admin only" });
  }
  next();
};
