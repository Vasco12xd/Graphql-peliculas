import { IResolvers } from '@graphql-tools/utils';
import { Db, ObjectId } from 'mongodb';

// Resolver de generos con operaciones CRUD en MongoDB
// Los generos son referenciados por los directores como una relacion de documentos
const genresResolver: IResolvers = {
    Query: {
        // Retorna todos los generos almacenados en la coleccion de MongoDB
        getGenres: async (parent, args, context: Db) => {
            try {
                return await context.collection('genres').find().toArray() ?? [];
            } catch (error) {
                console.log(error);
            }
        }
    },
    Mutation: {
        // Inserta un nuevo genero en la coleccion de MongoDB
        createGenre: async (parent, args, context: Db) => {
            try {
                await context.collection('genres').insertOne(args.genre);
                return 'Genre created successfully';
            } catch (error) {
                console.log(error);
            }
        },

        // Actualiza los campos de un genero existente identificado por su _id de MongoDB
        updateGenre: async (parent, args, context: Db) => {
            try {
                const existing = await context.collection('genres').findOne({ _id: new ObjectId(args._id) });
                if (!existing) throw new Error('Genre not found');
                await context.collection('genres').updateOne(
                    { _id: new ObjectId(args._id) },
                    { $set: args.genre }
                );
                return 'Genre updated successfully';
            } catch (error) {
                console.log(error);
            }
        }
    }
};

export default genresResolver;
