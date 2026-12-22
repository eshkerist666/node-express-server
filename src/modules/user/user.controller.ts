import { Router, Request, Response } from "express";
import { UserService } from './user.service'
import { CreateUserDto, createUserSchema, UpdateUserDto, updateUserSchema, UserIdDto, userIdSchema } from "./user.schema";
import { validateRequest } from "@/middlewares/validate-request.middleware";
import AppError from "@/config/AppError";
import HttpStatus from "@/constants/HttpStatus";
import ErrorMessages from "@/constants/ErrorMessages";

const router = Router()

const userService = new UserService()

router.get('/', async (req: Request, res: Response) => {

    const users = await userService.getAllUsers();
    res.status(200).json(users);
    
})

router.get('/:id', validateRequest({params: userIdSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        params: UserIdDto;
    };
}>) => {

    const { id } = res.locals.validatedRequest.params

    const user = await userService.getUserById(id);

    if (!user) {
        throw new AppError(
            HttpStatus.NOT_FOUND,
            ErrorMessages.USER_NOT_FOUND
        );
    }

    res.status(200).json(user);

})

router.post('/', validateRequest({body: createUserSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        body: CreateUserDto;
    }
}>) => {

    const body = res.locals.validatedRequest.body

    const user = await userService.createUser(body);
    res.status(201).json(user);
})

router.patch('/:id', validateRequest({params: userIdSchema, body: updateUserSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        params: UserIdDto,
        body: UpdateUserDto,
    }
}>) => {

    const { id } = res.locals.validatedRequest.params
    const body = res.locals.validatedRequest.body

    const user = await userService.updateUser(id, body);

    if (!user) {
        throw new AppError(
            HttpStatus.NOT_FOUND,
            ErrorMessages.USER_NOT_FOUND
        );
    }

    res.status(200).json(user);

})

router.delete('/:id', validateRequest({params: userIdSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        params: UserIdDto
    }
}>) => {

    const { id } = res.locals.validatedRequest.params
    const user = await userService.deleteUser(id);

    if (!user) {
        throw new AppError(
            HttpStatus.NOT_FOUND,
            ErrorMessages.USER_NOT_FOUND
        );
    }

    res.status(200).json(user);

})


export const userRouter = router