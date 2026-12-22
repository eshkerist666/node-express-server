import { Router, Request, Response } from "express";
import { BookingService } from './booking.service'
import { CreateBookingDto, createBookingSchema, UpdateBookingDto, updateBookingSchema, BookingIdDto, bookingIdSchema } from "./booking.schema";
import { validateRequest } from "@/middlewares/validate-request.middleware";
import AppError from "@/config/AppError";
import HttpStatus from "@/constants/HttpStatus";
import ErrorMessages from "@/constants/ErrorMessages";

const router = Router()

const bookingService = new BookingService()

router.get('/', async (req: Request, res: Response) => {

    const bookings = await bookingService.getAllBookings();
    res.status(200).json(bookings);
    
})

router.get('/:id', validateRequest({params: bookingIdSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        params: BookingIdDto;
    };
}>) => {

    const { id } = res.locals.validatedRequest.params

    const booking = await bookingService.getBookingById(id);

    if (!booking) {
        throw new AppError(
            HttpStatus.NOT_FOUND,
            ErrorMessages.BOOKING_NOT_FOUND
        );
    }

    res.status(200).json(booking);

})

router.post('/', validateRequest({body: createBookingSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        body: CreateBookingDto;
    }
}>) => {

    const body = res.locals.validatedRequest.body

    const booking = await bookingService.createBooking(body);
    res.status(201).json(booking);
})

router.patch('/:id', validateRequest({params: bookingIdSchema, body: updateBookingSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        params: BookingIdDto,
        body: UpdateBookingDto,
    }
}>) => {

    const { id } = res.locals.validatedRequest.params
    const body = res.locals.validatedRequest.body

    const booking = await bookingService.updateBooking(id, body);

    if (!booking) {
        throw new AppError(
            HttpStatus.NOT_FOUND,
            ErrorMessages.BOOKING_NOT_FOUND
        );
    }

    res.status(200).json(booking);

})

router.delete('/:id', validateRequest({params: bookingIdSchema}), async (req: Request, res: Response<any, {
    validatedRequest: {
        params: BookingIdDto
    }
}>) => {

    const { id } = res.locals.validatedRequest.params
    const booking = await bookingService.deleteBooking(id);

    if (!booking) {
        throw new AppError(
            HttpStatus.NOT_FOUND,
            ErrorMessages.BOOKING_NOT_FOUND
        );
    }

    res.status(200).json(booking);

})


export const bookingRouter = router