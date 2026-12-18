export const rbacMiddleware = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Akses ditolak: Autentikasi diperlukan.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Akses dilarang (403): Role '${req.user.role}' tidak memiliki izin untuk rute ini. Diperlukan role: [${allowedRoles.join(', ')}].`,
      });
    }

    next();
  };
};
