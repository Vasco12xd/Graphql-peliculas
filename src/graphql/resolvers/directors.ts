import { IResolvers } from '@graphql-tools/utils';
import { Db, ObjectId } from 'mongodb';

// Resolver de directores con operaciones CRUD en MongoDB
// Incluye resolucion de la relacion entre Director y Genre (similar a Employee-Skill)
const directorsResolver: IResolvers = {
    Query: {
        // Obtiene todos los directores almacenados en la coleccion de MongoDB
        getDirectors: async (parent, args, context: Db) => {
            try {
                return await context.collection('directors').find().toArray() ?? [];
            } catch (error) {
                console.log(error);
            }
        }
    },
    Mutation: {
        // Crea un director nuevo validando primero que no exista uno con el mismo nombre
        // La busqueda por nombre es insensible a mayusculas usando una expresion regular
        createDirector: async (parent, args, context: Db) => {
            try {
                const regex = new RegExp(args?.director?.name, 'i');
                const existing = await context.collection('directors').findOne({ name: regex });
                if (existing) throw new Error('Director already exists');
                await context.collection('directors').insertOne(args.director);
                return 'Director created successfully';
            } catch (error) {
                console.log(error);
                return error;
            }
        },

        // Actualiza los campos de un director existente identificado por su _id de MongoDB
        updateDirector: async (parent, args, context: Db) => {
            try {
                const existing = await context.collection('directors').findOne({ _id: new ObjectId(args._id) });
                if (!existing) throw new Error('Director not found');
                await context.collection('directors').updateOne(
                    { _id: new ObjectId(args._id) },
                    { $set: args.director }
                );
                return 'Director updated successfully';
            } catch (error) {
                console.log(error);
            }
        }
    },

    // Resolver anidado que transforma los IDs de generos guardados en el documento del director
    // en objetos Genre completos consultando la coleccion de genres en MongoDB
    Director: {
        async genres(parent, args, context: Db) {
            try {
                const genreList = parent.genres.map(async (id: string) => {
                    return await context.collection('genres').findOne({ _id: new ObjectId(id.toString()) });
                });
                return genreList;
            } catch (error) {
                console.log(error);
            }
        }
    }
};

export default directorsResolver;
