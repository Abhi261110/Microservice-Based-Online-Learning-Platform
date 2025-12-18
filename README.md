# Download and Install the below applications
- VS code
- Node JS
- RabbitMQ (With the Erlang(pre-requisite))
- MongoDB Compass

# Install dependencies in the terminal
- cd .\Frontend
  npm install
- cd .\Express-api-gateway
  npm install
- cd .\User Management
  npm install
  - cd .\Course Management
  npm install
- cd .\Content Delivery
  npm install
- cd .\Progress Tracking
  npm install

# Libraries 
# Already added necessary libraries in package.json of each service

# MongoDB
- Add new connection of MongoDB

# RabbitMQ
- Start the RabbitMQ service in devive
- Go to web browser and enter http://localhost:15672/
- Login with username and password (guest and guest)

# Run the Services
- Start each service in separate terminal windows

- cd .\Express-api-gateway
  node index.js
- cd .\User Management
  npm start
- cd .\Course Management
  npm start
- cd .\Content Delivery
  npm start
- cd .\Progress Tracking
  npm start
- cd .\Frontend
  npm run serve

  Server starts at localhost:8080

# Web Page
- Open web browser and enter http://localhost:8080/