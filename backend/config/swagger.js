const swaggerJsdoc = require('swagger-jsdoc');
const path = require('path');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'PrimeTrade Task API',
      version: '1.0.0',
      description: 'API documentation for the Intern Task. Authentication is JWT-based.',
      contact: {
        name: 'Dikshant Ahalawat',
        email: 'dikshantahalawat2005@gmail.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000/api/v1',
        description: 'Local Development Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  // Use absolute paths so this works whether you run from repo root or /backend
  apis: [path.join(__dirname, '../routes/*.js')],
};
const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;