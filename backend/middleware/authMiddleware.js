// Simple role-based middleware
// Checks the 'role' header sent from frontend

const requireAdmin = (req, res, next) => {
    const role = req.headers['role'];

    if (!role) {
        return res.status(401).json({
            success: false,
            message: 'Authentication required'
        });
    }

    if (role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin privileges required.'
        });
    }

    next();
};

module.exports = { requireAdmin };
