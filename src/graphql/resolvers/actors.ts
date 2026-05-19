import { IResolvers } from '@graphql-tools/utils';
import { ActorDataSource } from '../../data/actorsdata';
import { Db } from 'mongodb';

// Resolver de actores con soporte dual: datos en memoria y operaciones en MongoDB
// Las queries locales usan ActorDataSource, las de Mongo usan el contexto de DB
const actorsResolver: IResolvers = {
    Query: {
        // Retorna todos los actores desde la fuente de datos en memoria
        getActors: () => ActorDataSource,

        // Busca actores por nombre en la fuente estatica, sin distincion de mayusculas
        getActorByName: (parent, { name }) => {
            return ActorDataSource.filter(actor =>
                actor.name.toLowerCase().includes(name.toLowerCase())
            );
        },

        // Obtiene todos los actores almacenados en la coleccion de MongoDB
        getActorsInMongo: async (parent, args, context: Db) => {
            try {
                return await context.collection('actors').find().toArray() ?? [];
            } catch (error) {
                console.log(error);
            }
        }
    },
    Mutation: {
        // Inserta un nuevo actor en la fuente de datos en memoria
        // El _id se genera automaticamente a partir del tamanio actual del arreglo
        createActor: (parent, { input }) => {
            const newActor = {
                _id: String(ActorDataSource.length + 1),
                ...input
            };
            ActorDataSource.push(newActor);
            return newActor;
        },

        // Persiste un actor en la coleccion de MongoDB
        createActorInMongo: async (parent, args, context: Db) => {
            try {
                await context.collection('actors').insertOne(args.actor);
                return 'Actor created successfully';
            } catch (error) {
                console.log(error);
            }
        },

        // Actualiza un actor existente en la fuente de datos en memoria por _id
        updateActor: (parent, { _id, input }) => {
            const index = ActorDataSource.findIndex(actor => actor._id === _id);
            if (index !== -1) {
                const updated = { _id, ...input };
                ActorDataSource[index] = updated;
                return updated;
            }
            throw new Error('Actor not found');
        },

        // Elimina un actor de la fuente de datos en memoria por _id
        deleteActor: (parent, { _id }) => {
            const index = ActorDataSource.findIndex(actor => actor._id === _id);
            if (index !== -1) {
                ActorDataSource.splice(index, 1);
                return true;
            }
            throw new Error('Actor not found');
        }
    }
};

export default actorsResolver;
