import * as Logger from 'bunyan';
import * as cookieParser from 'cookie-parser';
import * as cors from 'cors';
import * as express from 'express';
import 'module-alias/register';
import * as mongoose from 'mongoose';

import { LoggerFactory } from '_app/factories';
import { Controller } from '_app/interfaces';
import { errorMiddleware, loggerMiddleware, trackingMiddleware } from '_app/middlewares';

import { Env } from './config';
import { initializeJobDashboard } from './jobs';

class App {
  public app: express.Application;
  private logger: Logger;
  private loggerEnabled = process.env.ENABLE_FULL_LOG === '1';

  constructor(logger: LoggerFactory, controllers: Controller[]) {
    this.app = express();

    this.logger = logger.getNamedLogger('app-root');
    this.app.use(cors());
    this.app.use(express.static('public'));
    this.app.get('/', function (req, res) {
      res.sendFile('/index.html');
    });

    this.connectToTheDatabase();
    this.initializeMiddlewares();
    this.initializeControllers(controllers);
    this.initializeErrorHandling();

    initializeJobDashboard(this.app);
  }

  public listen() {
    this.app.listen(process.env.PORT, () => {
      console.log(`App listening on the port ${process.env.PORT}`);
    });
  }

  public getServer() {
    return this.app;
  }

  private initializeMiddlewares() {
    this.app.use(
      express.json({
        limit: Env.REQUEST_BODYSIZE_LIMIT,
        verify: (req, res, buf) => {
          if (req.url === '/webhooks/stripe' || req.url === '/webhooks/binancepay') {
            (req as any).rawBody = buf.toString();
          }
        },
      }),
    );
    this.app.use(express.urlencoded({ limit: Env.REQUEST_BODYSIZE_LIMIT, extended: true }));
    this.app.use(cookieParser());

    if (this.loggerEnabled) {
      this.app.use(loggerMiddleware(this.logger));
    }

    if (!Env.IS_TESTING) {
      this.app.use(trackingMiddleware());
    }
  }

  private initializeControllers(controllers: Controller[]) {
    controllers.forEach((controller) => {
      this.app.use('/', controller.router);
    });
  }

  private initializeErrorHandling() {
    this.app.use(errorMiddleware(this.logger));
  }

  private connectToTheDatabase() {
    const { MONGO_PATH } = process.env;
    mongoose.set('strictQuery', false);
    mongoose.connect(MONGO_PATH, (error) => {
      if (!error) {
        console.log('Database connected');
      }
    });
  }
}

export default App;
