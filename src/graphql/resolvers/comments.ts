import { IResolvers } from '@graphql-tools/utils';
import axios from 'axios';

// Resolver de comentarios que consume una API REST externa mediante Axios
// JSONPlaceholder es una API publica de pruebas ampliamente usada en desarrollo
// Demuestra la integracion de GraphQL con servicios externos (no solo MongoDB)
const commentsResolver: IResolvers = {
    Query: {
        async getComments() {
            try {
                // Se limita la respuesta a 20 comentarios para no sobrecargar la interfaz
                const response = await axios.get('https://jsonplaceholder.typicode.com/comments?_limit=20');
                return response.data;
            } catch (error) {
                console.error('Error fetching comments from external API:', error);
                return [];
            }
        }
    }
};

export default commentsResolver;
