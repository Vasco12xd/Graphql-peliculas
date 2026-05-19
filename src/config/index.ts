import dotenv from 'dotenv';

// Carga las variables del archivo .env al objeto process.env
dotenv.config();

// Objeto de configuracion centralizado que expone las variables de entorno necesarias
// Se accede desde cualquier modulo importando este archivo en lugar de process.env directamente
const config = {
    port: process.env.PORT || '4000',
    mongoUrl: process.env.MONGO_URI,
    dbName: process.env.DB_NAME,
    jwtSecret: process.env.JWT_SECRET || 'secret_key'
};

export default config;
