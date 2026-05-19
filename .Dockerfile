# Imagen base Node.js 20 Alpine para un contenedor ligero y actualizado
FROM node:20-alpine

# Directorio de trabajo dentro del contenedor
WORKDIR /app

# Se copian primero los archivos de dependencias para aprovechar el cache de capas de Docker
# Si package.json no cambia, Docker reutiliza la capa de npm install en builds posteriores
COPY package.json package-lock.json /app/

# Se copia el resto del codigo fuente al contenedor
COPY . /app/

# Instalacion de todas las dependencias del proyecto
RUN npm install

# Puerto en el que escuchara la aplicacion GraphQL
EXPOSE 4000

# Comando de inicio de la aplicacion
CMD ["npm", "start"]
