const { body, validationResult } = require("express-validator");
const pool = require("../db/pool");


const validateUserAccountCreation = [
  body('first_name').trim()
    .isLength({min: 1,max: 10}).withMessage('*First name cannot exceed the range 1-10 characters').bail()
    .isAlpha().withMessage('*First name must only contain letters').bail(),
  body('last_name').trim()
    .isLength({min: 1,max: 10}).withMessage('*Last name cannot exceed the range 1-10 characters').bail()
    .isAlpha().withMessage('*Last name must only contain letters').bail(),
  body('username').trim()
    .isLength({min: 2, max: 20}).withMessage('*Username should be of atleast 2 characters and maximum of 20').bail()
    .isSlug().withMessage('*Only alphanumeric,hyphens(-) and underscore(_) are allowed for usernames').bail()
    .custom(async value=>{
      const { rows } = await pool.query('select * from users where username=$1',[value]);
      const user = rows[0];
      if(user){
        throw new Error('*Username already exists');
      }else{
        return true;
      }
    }).bail(),
  body('password').trim()
    .isLength({min: 4, max: 10}).withMessage('*Password should be of atleast 2 characters and maximum of 10').bail(),
  body('confirm_password').trim()
    .custom((value,{req})=>{
      if(value !== req.body.password){
        throw new Error("*Passwords do not match")
      }else{
        return true;
      }
    }).bail(),
  function (req,res,next){
    const errors = validationResult(req);
    if(!errors.isEmpty()){
      req.flash('validationErrors', errors.mapped());
      req.flash('oldInput', req.body);
      return res.redirect("/sign-up");
    }else{
      next();
    }
  }
];

const validateUserPost = [
  body('postTitle').trim()
    .notEmpty().withMessage('*Title cannot be empty').bail()
    .isLength({max: 255}).withMessage('*Title cannot have more than 255 characters').bail(),
  body('postContent').trim()
    .notEmpty().withMessage('*Post body cannot be empty').bail(),

  function (req,res,next){
    const errors = validationResult(req);
    if(!errors.isEmpty()){
      req.flash('validationErrors', errors.mapped());
      req.flash('oldInput', req.body);
      return res.redirect("/new");
    }else{
      next();
    }
  }
];

module.exports = {
  validateUserAccountCreation,
  validateUserPost
};
