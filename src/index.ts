import express, { Application } from 'express';
import cors from 'cors';
import { ApolloServer } from 'apollo-server-express';
import { ApolloServerPluginLandingPageGraphQLPlayground } from 'apollo-server-core';
import { schema } from './graphql';
import MongoLib from './mongo';

const app: Application = express();

// Se habilita CORS para permitir peticiones desde cualquier origen durante el desarrollo
app.use(cors());

// Se inicializa Apollo Server con el schema combinado de todos los modulos
// La opcion introspection permite usar el playground de GraphQL en el navegador
const server = new ApolloServer({
    schema,
    introspection: true,
    plugins: [
        // Plugin que habilita la interfaz grafica del Playground en el navegador
        ApolloServerPluginLandingPageGraphQLPlayground()
    ],
    // La funcion context se ejecuta en cada peticion entrante
    // Proporciona la conexion a la base de datos a todos los resolvers
    context: async () => new MongoLib().connect()
});

// Se inicia el servidor y se registra el middleware de Apollo sobre Express
server.start().then(() => {
    server.applyMiddleware({ app });
    app.listen({ port: process.env.PORT || 4000 }, () => {
        console.log(`Server ready at http://localhost:${process.env.PORT || 4000}${server.graphqlPath}`);
    });
});
