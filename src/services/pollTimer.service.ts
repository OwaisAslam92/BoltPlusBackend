import { PollTime } from '_app/enums';
import { BaseService } from '_app/interfaces/baseService.interface';

export class PollTimerService extends BaseService {
  public time: number = 5 * 60 * 1000; // time in sec
  public callback: { onStart: () => void; onEnd: () => void };
  public onStart: () => void;
  public onEnd: () => void;

  constructor(time: PollTime, callback: { onStart: () => void; onEnd: () => void }) {
    super('poll-timer-service');
    this.time = Number(time?.slice(0, -1)) * 60 * 1000;
    this.callback = callback;
    this.start();
  }

  public async start() {
    this.callback?.onStart();
    await new Promise((r) => setTimeout(r, this.time));
    this.callback?.onEnd();
  }
}
