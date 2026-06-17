const router = require('express').Router();
const { body } = require('express-validator');
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/auth');
const ctrl = require('../controllers/authController');

const storage = multer.diskStorage({
  destination: (req,file,cb) => cb(null,'uploads/'),
  filename: (req,file,cb) => cb(null,`avatar-${Date.now()}${path.extname(file.originalname)}`)
});
const upload = multer({ storage, limits:{fileSize:5*1024*1024},
  fileFilter:(req,file,cb)=>{ const ok=['.jpg','.jpeg','.png','.gif','.webp']; cb(null, ok.includes(path.extname(file.originalname).toLowerCase())); }
});

router.post('/register',[body('name').trim().notEmpty(),body('email').isEmail(),body('password').isLength({min:6})],ctrl.register);
router.post('/login',[body('email').isEmail(),body('password').notEmpty()],ctrl.login);
router.get('/me',protect,ctrl.getMe);
router.post('/forgot-password',ctrl.forgotPassword);
router.post('/reset-password',ctrl.resetPassword);
router.post('/upload-avatar',protect,upload.single('avatar'),ctrl.uploadAvatar);
router.put('/profile',protect,ctrl.updateProfile);
module.exports = router;
