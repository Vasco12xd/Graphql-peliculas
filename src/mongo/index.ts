import { MongoClient, Db, MongoClientOptions } from 'mongodb';
import config from '../config';

const options = {
    useNewUrlParser: true,
    useUnifiedTopology: true,
} as MongoClientOptions;

// Clase MongoLib que gestiona la conexion a la base de datos MongoDB
// Implementa el patron Singleton mediante una propiedad estatica
// Esto garantiza que solo exista una conexion activa durante toda la ejecucion
export default class MongoLib {
    private client: MongoClient;
    private dbName: any = config.dbName;
    private mongoUri: any = config.mongoUrl;

    // La conexion se guarda como propiedad estatica para ser compartida entre instancias
    private static connection: Db;

    constructor() {
        this.client = new MongoClient(this.mongoUri, options);
    }

    // Establece la conexion solo si no existe una previa
    // Retorna el objeto Db para ser usado como contexto en los resolvers de GraphQL
    async connect() {
        if (!MongoLib.connection) {
            try {
                await this.client.connect();
                console.log('Connected successfully to MongoDB');
                MongoLib.connection = this.client.db(this.dbName);
            } catch (error) {
                console.log(error);
            }
        }
        return MongoLib.connection;
    }
}
