# GraphQL Movies Catalog

API GraphQL para la gestion de un catalogo de peliculas, actores, directores y generos, con autenticacion JWT y consumo de servicios externos mediante Axios. Construida con Apollo Server, MongoDB y contenerizada con Docker.

---

## Tecnologias utilizadas

- **Node.js** con **TypeScript**
- **Apollo Server Express** — servidor GraphQL
- **MongoDB** — base de datos documental
- **Axios** — consumo de API REST externa
- **JSON Web Tokens (JWT)** — autenticacion
- **Docker** y **Docker Compose** — contenerizacion

---

## Estructura del proyecto

```
graphql-movies-catalog/
├── src/
│   ├── config/
│   │   └── index.ts          # Variables de entorno centralizadas
│   ├── data/
│   │   ├── moviesdata.ts     # Fuente de datos estatica de peliculas
│   │   └── actorsdata.ts     # Fuente de datos estatica de actores
│   ├── graphql/
│   │   ├── resolvers/
│   │   │   ├── movies.ts     # Resolver de peliculas (datos estaticos)
│   │   │   ├── actors.ts     # Resolver de actores (estatico + MongoDB)
│   │   │   ├── directors.ts  # Resolver de directores (MongoDB + relacion genres)
│   │   │   ├── genres.ts     # Resolver de generos (MongoDB)
│   │   │   ├── users.ts      # Resolver de usuarios (MongoDB + JWT)
│   │   │   ├── comments.ts   # Resolver de comentarios (Axios - API externa)
│   │   │   └── index.ts      # Merge de todos los resolvers
│   │   ├── schemas/
│   │   │   ├── movies.graphql
│   │   │   ├── actors.graphql
│   │   │   ├── directors.graphql
│   │   │   ├── genres.graphql
│   │   │   ├── users.graphql
│   │   │   └── comments.graphql
│   │   └── index.ts          # Schema ejecutable combinado
│   ├── mongo/
│   │   └── index.ts          # Conexion MongoDB (patron Singleton)
│   └── index.ts              # Punto de entrada del servidor
├── .Dockerfile
├── .env
├── .gitignore
├── docker-compose.yaml
├── package.json
└── tsconfig.json
```

---

## Requisitos previos

- [Node.js 18+](https://nodejs.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)

---

## Configuracion del entorno

Crea un archivo `.env` en la raiz del proyecto con el siguiente contenido:

```env
PORT=4000
MONGO_URI=mongodb://admin:secret@localhost:27017
DB_NAME=moviesdb
JWT_SECRET=movies_jwt_secret_key
```

> Al ejecutar con Docker, la URI de Mongo usa el nombre del servicio (`mongodb`) en lugar de `localhost`.

---

## Ejecucion con Docker (recomendado)

```bash
# Construir y levantar los contenedores
docker-compose up --build

# Detener los contenedores
docker-compose down
```

El servidor estara disponible en: `http://localhost:37111/graphql`

---

## Ejecucion local sin Docker

```bash
# Instalar dependencias
npm install

# Iniciar en modo desarrollo
npm run dev
```

El servidor estara disponible en: `http://localhost:4000/graphql`

---

## Funcionalidades del API

### Peliculas (datos estaticos)
```graphql
query {
  getMovies {
    _id
    title
    genre
    year
    rating
  }
}

query {
  getMovieByGenre(genre: "Crime") {
    title
    director
  }
}
```

### Actores (datos estaticos + MongoDB)
```graphql
query {
  getActors { _id name nationality }
}

mutation {
  createActorInMongo(actor: {
    name: "Tom Hardy"
    birthDate: "1977-09-15"
    nationality: "British"
    email: "tom.hardy@movies.com"
  })
}
```

### Generos (MongoDB)
```graphql
mutation {
  createGenre(genre: { name: "Thriller", description: "Suspense and tension" })
}

query {
  getGenres { _id name description }
}
```

### Directores (MongoDB con relacion a Generos)
```graphql
mutation {
  createDirector(director: {
    name: "Denis Villeneuve"
    email: "denis@movies.com"
    age: 56
    nationality: "Canadian"
    yearsOfExperience: 25
    genres: ["<genre_id>"]
  })
}

query {
  getDirectors {
    name
    genres { name }
  }
}
```

### Usuarios y Autenticacion JWT
```graphql
mutation {
  createUser(userInput: {
    name: "Juan"
    email: "juan@movies.com"
    password: "123456"
  })
}

mutation {
  authUser(authInput: { email: "juan@movies.com", password: "123456" }) {
    token
  }
}

query {
  getCurrentUser(token: "<tu_token>") {
    name
    email
  }
}
```

### Comentarios (API externa via Axios)
```graphql
query {
  getComments {
    id
    name
    email
    body
  }
}
```

---

## Decisiones de diseno

- **Patron Singleton en MongoDB**: la clase `MongoLib` mantiene una unica conexion activa durante toda la ejecucion mediante una propiedad estatica, evitando la creacion de multiples clientes.
- **Contexto de Apollo**: la conexion a la base de datos se inyecta como contexto en cada peticion GraphQL, permitiendo que todos los resolvers accedan a ella sin instanciarla directamente.
- **Fuente de datos dual**: actores y peliculas tienen una fuente estatica en memoria para demostrar operaciones sin base de datos, y tambien soporte MongoDB para persistencia real.
- **Relacion Director-Genero**: los documentos de directores almacenan IDs de generos. El resolver anidado `Director.genres` los convierte en objetos completos en tiempo de ejecucion.
- **JWT desde variable de entorno**: el secret de firma del token se lee desde `.env`, evitando valores hardcodeados en el codigo fuente.
