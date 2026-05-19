import { IResolvers } from '@graphql-tools/utils';
import { MovieDataSource } from '../../data/moviesdata';

// Resolver de peliculas que opera sobre la fuente de datos estatica en memoria
// No requiere contexto de base de datos ya que los datos estan precargados
const moviesResolver: IResolvers = {
    Query: {
        // Retorna el listado completo de peliculas desde la fuente estatica
        getMovies() {
            return MovieDataSource;
        },

        // Filtra peliculas por genero usando una comparacion sin distinguir mayusculas
        getMovieByGenre(parent, { genre }) {
            return MovieDataSource.filter(movie =>
                movie.genre.toLowerCase().includes(genre.toLowerCase())
            );
        }
    }
};

export default moviesResolver;
