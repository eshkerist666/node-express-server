import { Router, Request, Response } from "express";
import { validateRequest } from "@/middlewares/validate-request.middleware";
import AppError from "@/config/AppError";
import HttpStatus from "@/constants/HttpStatus";
import ErrorMessages from "@/constants/ErrorMessages";
import { EquipmentService } from "./equipment.service";
import { CreateEquipmentDto, createEquipmentSchema, EquipmentIdDto, EquipmentIdSchema, UpdateEquipmentDto, updateEquipmentSchema } from "./equipment.schema";

const router = Router()

const equipmentService = new EquipmentService()

router.get('/', async (req: Request, res: Response) => {

    const users = await equipmentService.getAllEquipment();
    res.status(200).json(users);
    
})

router.get('/:id', validateRequest({params: EquipmentIdSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        params: EquipmentIdDto;
    };
}>) => {

    const { id } = res.locals.validatedRequest.params

    const equipment = await equipmentService.getEquipmentById(id);

    if (!equipment) {
        throw new AppError(
            HttpStatus.NOT_FOUND,
            ErrorMessages.EQUIPMENT_NOT_FOUND
        );
    }

    res.status(200).json(equipment);

})

router.post('/', validateRequest({body: createEquipmentSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        body: CreateEquipmentDto
    }
}>) => {
    const body = res.locals.validatedRequest.body

    const equipment = await equipmentService.createEquipment(body)

    res.status(201).json(equipment)

})

router.patch('/:id', validateRequest({params: EquipmentIdSchema, body: updateEquipmentSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        params: EquipmentIdDto,
        body: UpdateEquipmentDto,
    }
}>) => {

    const { id } = res.locals.validatedRequest.params
    const body = res.locals.validatedRequest.body

    const equipment = await equipmentService.updateEquipment(id, body);

    if (!equipment) {
        throw new AppError(
            HttpStatus.NOT_FOUND,
            ErrorMessages.EQUIPMENT_NOT_FOUND
        );
    }

    res.status(200).json(equipment);

})

router.delete('/:id', validateRequest({params: EquipmentIdSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        params: EquipmentIdDto
    }
}>) => {

    const { id } = res.locals.validatedRequest.params
    const equipment = await equipmentService.deleteEquipment(id);

    if (!equipment) {
        throw new AppError(
            HttpStatus.NOT_FOUND,
            ErrorMessages.EQUIPMENT_NOT_FOUND
        );
    }

    res.status(200).json(equipment);

})

export const equipmentRouter = router