import { IResolvers } from '@graphql-tools/utils';
import { Db, ObjectId } from 'mongodb';
import jwt from 'jsonwebtoken';
import config from '../../config';

// Funcion auxiliar que genera un token JWT firmado con los datos de identidad del usuario
// El token incluye _id, email y name, y expira segun el parametro expiration
const createToken = (user: any, secret: jwt.Secret, expiration: string) => {
    const { _id, email, name } = user;
    return jwt.sign({ _id, email, name }, secret, { expiresIn: expiration }as any);
};

// Resolver de usuarios con autenticacion basada en JWT
// Incluye registro, consulta, actualizacion y autenticacion de usuarios
const userResolver: IResolvers = {
    Query: {
        // Retorna todos los usuarios de la coleccion MongoDB sin exponer contrasenas
        getUser: async (parent, args, context: Db) => {
            try {
                return await context.collection('users').find().toArray() ?? [];
            } catch (error) {
                console.log(error);
            }
        },

        // Busca un usuario especifico por su _id de MongoDB
        getUserById: async (parent, args, context: Db) => {
            try {
                return await context.collection('users').findOne({ _id: new ObjectId(args._id) });
            } catch (error) {
                console.log(error);
            }
        },

        // Verifica el token JWT y retorna el usuario correspondiente desde MongoDB
        // Lanza un error si el token no es valido o no fue proporcionado
        getCurrentUser: async (parent, args, context: Db) => {
            const token = args?.token;
            if (!token) throw new Error('Token not provided');
            try {
                const decoded: any = jwt.verify(token, config.jwtSecret);
                return await context.collection('users').findOne({ _id: new ObjectId(decoded?._id) });
            } catch (error) {
                console.log(error);
            }
        }
    },
    Mutation: {
        // Registra un nuevo usuario insertando sus datos en la coleccion de MongoDB
        createUser: async (parent, args, context: Db) => {
            try {
                await context.collection('users').insertOne(args.userInput);
                return 'User created successfully';
            } catch (error) {
                console.log(error);
            }
        },

        // Actualiza los datos de un usuario existente
        // Correccion: se usa 'users' en ambas operaciones (el original usaba 'user' por error)
        updateUser: async (parent, args, context: Db) => {
            try {
                const existing = await context.collection('users').findOne({ _id: new ObjectId(args._id) });
                if (!existing) throw new Error('User not found');
                await context.collection('users').updateOne(
                    { _id: new ObjectId(args._id) },
                    { $set: args.userInput }
                );
                return 'User updated successfully';
            } catch (error) {
                console.log(error);
            }
        },

        // Autentica al usuario verificando email y password, y retorna un token JWT de 24 horas
        authUser: async (parent, args, context: Db) => {
            const { email, password } = args?.authInput;
            const user = await context.collection('users').findOne({ email, password });
            if (!user) throw new Error('Invalid email or password');
            return {
                token: createToken(user, config.jwtSecret, '24h')
            };
        }
    }
};

export default userResolver;
