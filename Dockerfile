# Etapa 1: Build de la app Angular
FROM node:22.1.0-alpine AS builder

# Establece directorio de trabajo
WORKDIR /app

# Copia package.json y package-lock.json
COPY package*.json ./

# Instala dependencias
RUN npm install --legacy-peer-deps

# Copia todo el proyecto (incluye angular.json, tsconfig, src/, etc.)
COPY . .

# Compila la aplicación con el entorno de producción
RUN npm run build -- --configuration=production

# Etapa 2: Servir app Angular con NGINX
FROM nginx:stable-alpine as production

# Copia el build de Angular al directorio de NGINX
COPY --from=builder /app/dist/fronted-tona2025/browser /usr/share/nginx/html

# Copia configuración personalizada de NGINX si tienes una (opcional)
COPY nginx.conf /etc/nginx/nginx.conf

# Expone el puerto
EXPOSE 80

# Comando por defecto
CMD ["nginx", "-g", "daemon off;"]
