import express, { NextFunction, Request, Response } from 'express';
import { userRouter } from './modules/user/user.controller';
import { equipmentRouter } from './modules/equipment/equipment.controller';
import { roomRouter } from './modules/room/room.controller';
import helmet from "helmet";
import cors from 'cors';
import { requestLogger } from './middlewares/request-logger.middleware';
import errorHandler from './middlewares/error-handler.middleware';
import { bookingRouter } from './modules/booking/booking.controller';


const app = express();

app.use(express.json());
app.use(requestLogger);
app.use(helmet());

const allowedOrigins = (
    process.env.CLIENT_ORIGINS ?? ''
)
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use('/api/users', userRouter);
app.use('/api/equipment', equipmentRouter)
app.use('/api/rooms', roomRouter)
app.use('/api/bookings', bookingRouter)

app.get('/api/health', (req: Request, res: Response) => {
    res.status(200).json({
        message: "OK"
    })
})


app.use((req: Request, res: Response) => {
    res.status(404).json({
        message: 'Not Found'
    });
});

app.use(errorHandler);

export default app;