import app from './app';
import 'dotenv/config';
import logger from './config/log';

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    logger.info(`Server is running on port ${process.env.PORT}`)
});