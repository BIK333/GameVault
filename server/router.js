const middleware = require('./middleware');
const controllers = require('./controllers');

// Register application routes.
const router = (app) => {
  // Account authentication routes.
  app.get('/login', middleware.requiresLogout, controllers.Account.loginPage);
  app.post('/login', middleware.requiresLogout, controllers.Account.login);
  app.post('/signup', middleware.requiresLogout, controllers.Account.signup);

  // Logout route.
  app.get('/logout', middleware.requiresLogin, controllers.Account.logout);

  // Account settings.
  app.post('/changePassword', middleware.requiresLogin, controllers.Account.changePassword);
  app.get('/getAccount', middleware.requiresLogin, controllers.Account.getAccount);
  app.post('/togglePremium', middleware.requiresLogin, controllers.Account.togglePremium);

  // GameVault library page.
  app.get('/maker', middleware.requiresLogin, controllers.Game.libraryPage);

  // Game management routes.
  app.get('/getGames', middleware.requiresLogin, controllers.Game.getGames);
  app.post('/addGame', middleware.requiresLogin, controllers.Game.addGame);
  app.get('/getPremiumStats', middleware.requiresLogin, controllers.Game.getPremiumStats);
  app.post('/updateGame', middleware.requiresLogin, controllers.Game.updateGame);
  app.post('/deleteGame', middleware.requiresLogin, controllers.Game.deleteGame);
  app.get('/exportGames', middleware.requiresLogin, controllers.Game.exportGames);

  // Home page.
  app.get('/', middleware.requiresLogout, controllers.Account.loginPage);
  
  // Display a custom page for unknown routes.
  app.use((req, res) => {
  res.status(404).render('404');
  });
};

module.exports = router;