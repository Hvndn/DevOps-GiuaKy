# Sử dụng node image bản lts-alpine để tối ưu kích thước
FROM node:18-alpine

# Thư mục làm việc trong container
WORKDIR /app

# Copy package files và cài đặt dependencies
COPY package*.json ./
RUN npm install

# Copy toàn bộ mã nguồn
COPY . .

# Mở cổng 5000
EXPOSE 5000

# Chạy ứng dụng
CMD ["node", "server.js"]
