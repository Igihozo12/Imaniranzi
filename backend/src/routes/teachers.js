const router = require('express').Router();
const {protect,authorize}=require('../middleware/auth');
const ctrl=require('../controllers/teachersController');
router.use(protect);
router.get('/',ctrl.getAll); router.get('/:id',ctrl.getOne);
router.post('/',authorize('admin'),ctrl.create);
router.put('/:id',authorize('admin'),ctrl.update);
router.delete('/:id',authorize('admin'),ctrl.remove);
module.exports=router;
