import { GraphQLSchema } from 'graphql';
import 'graphql-import-node';
import moviesSchema    from './schemas/movies.graphql';
import actorsSchema    from './schemas/actors.graphql';
import directorsSchema from './schemas/directors.graphql';
import genresSchema    from './schemas/genres.graphql';
import usersSchema     from './schemas/users.graphql';
import commentsSchema  from './schemas/comments.graphql';
import { makeExecutableSchema } from '@graphql-tools/schema';
import mergeTypeDefs from 'graphql-tools-merge-typedefs';
import moviesResolver    from './resolvers/movies';
import actorsResolver    from './resolvers/actors';
import directorsResolver from './resolvers/directors';
import genresResolver    from './resolvers/genres';
import usersResolver     from './resolvers/users';
import commentsResolver  from './resolvers/comments';

// Se combinan todos los schemas GraphQL en un unico conjunto de definiciones de tipos
// y se asocian con sus respectivos resolvers para construir el schema ejecutable
export const schema: GraphQLSchema = makeExecutableSchema({
    typeDefs: mergeTypeDefs([
        moviesSchema,
        actorsSchema,
        directorsSchema,
        genresSchema,
        usersSchema,
        commentsSchema
    ]),
    resolvers: [
        moviesResolver,
        actorsResolver,
        directorsResolver,
        genresResolver,
        usersResolver,
        commentsResolver
    ]
});
