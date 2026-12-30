import express from "express";
import isAuth from "../middlewares/isAuth.js";
import { changePassword, getCurrentUser, updateProfile } from "../controllers/user.controller.js";

const userRouter = express.Router();

userRouter.get("/current-user", isAuth, getCurrentUser);
userRouter.patch("/profile", isAuth, updateProfile);
userRouter.post("/change-password", isAuth, changePassword);

export default userRouter;
