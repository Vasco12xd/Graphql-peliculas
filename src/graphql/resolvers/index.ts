import GMR from 'graphql-merge-resolvers';
import movies from './movies';
import actors from './actors';
import directors from './directors';
import genres from './genres';
import users from './users';
import comments from './comments';

// Combina todos los resolvers individuales en un unico objeto usando graphql-merge-resolvers
// Esto permite mantener cada modulo separado y unirlos aqui para el schema principal
const resolver: any = GMR.merge({
    movies,
    actors,
    directors,
    genres,
    users,
    comments
});

export default resolver;
