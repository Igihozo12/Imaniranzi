const router = require('express').Router();
const {protect,authorize}=require('../middleware/auth');
const ctrl=require('../controllers/gradesController');
router.use(protect);
router.get('/',ctrl.getAll); router.get('/student/:studentId',ctrl.getByStudent);
router.post('/',authorize('admin','teacher'),ctrl.create);
router.put('/:id',authorize('admin','teacher'),ctrl.update);
router.delete('/:id',authorize('admin'),ctrl.remove);
module.exports=router;
