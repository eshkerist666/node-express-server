import { Router, Request, Response } from "express";
import { RoomService } from './room.service'
import { CreateRoomDto, createRoomSchema, UpdateRoomDto, updateRoomSchema, RoomIdDto, roomIdSchema, roomEquipmentSchema, RoomEquipmentDto, roomEquipmentParamsSchema, RoomEquipmentParamsDto } from "./room.schema";
import { validateRequest } from "@/middlewares/validate-request.middleware";
import AppError from "@/config/AppError";
import HttpStatus from "@/constants/HttpStatus";
import ErrorMessages from "@/constants/ErrorMessages";

const router = Router()

const roomService = new RoomService()

router.get('/', async (req: Request, res: Response) => {

    const rooms = await roomService.getAllRooms();
    res.status(200).json(rooms);
    
})

router.get('/:id', validateRequest({params: roomIdSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        params: RoomIdDto;
    };
}>) => {

    const { id } = res.locals.validatedRequest.params

    const room = await roomService.getRoomById(id);

    if (!room) {
        throw new AppError(
            HttpStatus.NOT_FOUND,
            ErrorMessages.ROOM_NOT_FOUND
        );
    }

    res.status(200).json(room);

})

router.get('/:id/equipment', validateRequest({params: roomIdSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        params: RoomIdDto;
    };
}>) => {

    const { id } = res.locals.validatedRequest.params

    const room_equipment = await roomService.getRoomEquipment(id);

    res.status(200).json(room_equipment);

})



router.post('/', validateRequest({body: createRoomSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        body: CreateRoomDto;
    }
}>) => {

    const body = res.locals.validatedRequest.body

    const room = await roomService.createRoom(body);
    res.status(201).json(room);
})

router.post('/:id/equipment', validateRequest({body: roomEquipmentSchema, params: roomIdSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        body: RoomEquipmentDto;
        params: RoomIdDto
    }
}>) => {

    const { id } = res.locals.validatedRequest.params
    const body = res.locals.validatedRequest.body

    const room_equipment = await roomService.addRoomEquipment(id, body);
    res.status(201).json(room_equipment);
})

router.patch('/:id', validateRequest({params: roomIdSchema, body: updateRoomSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        params: RoomIdDto,
        body: UpdateRoomDto,
    }
}>) => {

    const { id } = res.locals.validatedRequest.params
    const body = res.locals.validatedRequest.body

    const room = await roomService.updateRoom(id, body);

    if (!room) {
        throw new AppError(
            HttpStatus.NOT_FOUND,
            ErrorMessages.ROOM_NOT_FOUND
        );
    }

    res.status(200).json(room);

})

router.delete('/:id', validateRequest({params: roomIdSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        params: RoomIdDto
    }
}>) => {

    const { id } = res.locals.validatedRequest.params
    const room = await roomService.deleteRoom(id);

    if (!room) {
        throw new AppError(
            HttpStatus.NOT_FOUND,
            ErrorMessages.ROOM_NOT_FOUND
        );
    }

    res.status(200).json(room);

})

router.delete('/:id/equipment/:equipment_id', validateRequest({params: roomEquipmentParamsSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        params: RoomEquipmentParamsDto
    }
}>) => {

    const { id, equipment_id } = res.locals.validatedRequest.params

    const room_equipment = await roomService.removeRoomEquipment(id, equipment_id);
    
    if (!room_equipment){
        throw new AppError(
            HttpStatus.NOT_FOUND,
            ErrorMessages.ROOM_EQUIPMENT_NOT_FOUND
        );
    }

    res.status(200).json(room_equipment);

})


export const roomRouter = router