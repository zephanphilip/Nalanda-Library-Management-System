const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger/swagger');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const bookRoutes = require('./routes/books');
const borrowRoutes = require('./routes/borrow');
const reportRoutes = require('./routes/reports');
const { ApolloServer } = require('apollo-server-express');
const typeDefs = require('./graphql/schema');
const resolvers = require('./graphql/resolvers');
const User = require('./models/User');
const { decryptAndVerify } = require('./utils/tokenUtil');

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Swagger UI
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// mount rest routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/borrow', borrowRoutes);
app.use('/api/reports', reportRoutes);


app.get('/', (req, res) => res.send('Nalanda Library Management System API'));

// Setup Apollo GraphQL
async function startApollo() {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    context: async ({ req }) => {
      // Attach user if Authorization header present
      const authHeader = req.headers.authorization || '';
      if (authHeader) {
        try {
          const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;
          const payload = decryptAndVerify(token);
          const user = await User.findById(payload.id).select('-password');
          return { req: { user } , user };
        } catch (err) {
          return { req: {} };
        }
      }
      return { req: {} };
    }
  });
  await server.start();
  server.applyMiddleware({ app, path: '/graphql' });
}

startApollo();

module.exports = app;
