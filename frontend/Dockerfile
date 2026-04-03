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
# Xóa cấu hình mặc định và thêm cấu hình riêng để hỗ trợ SPA routing và API proxy
RUN sed -i '10i \    location / {\n        try_files $uri $uri/ /index.html;\n    }\n\n    location /api {\n        proxy_pass http://backend:5000;\n        proxy_http_version 1.1;\n        proxy_set_header Upgrade $http_upgrade;\n        proxy_set_header Connection "upgrade";\n        proxy_set_header Host $host;\n        proxy_cache_bypass $http_upgrade;\n    }' /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
