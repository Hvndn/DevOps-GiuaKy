# Stage 1: Build React App
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# Tạo tệp .env tạm để build đúng URL
RUN echo "VITE_API_URL=http://localhost:5000/api/todos" > .env
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:stable-alpine
# Copy build files từ stage 1 vào nginx html directory
COPY --from=build /app/dist /usr/share/nginx/html
# Xóa cấu hình mặc định và thêm cấu hình riêng để hỗ trợ SPA routing
RUN sed -i '10i \    location / {\n        try_files $uri $uri/ /index.html;\n    }' /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
