import mongoose from 'mongoose';

import { PollCreateDto, PollVoteDto, UpdatePollDto } from '_app/dtos/poll.dto';
import { EVENT_TYPE, MESSAGE_TYPE, PollEntityType, PollStatusEvent, ROOM_TYPE } from '_app/enums';
import { HttpException, NotFoundException } from '_app/exceptions';
import { BaseService } from '_app/interfaces/baseService.interface';
import { pollAnswerModel, pollQuestionModel, pollVoteModel, streamMessageModel, userModel } from '_app/models';
import { getSocketClients, getSocketConnection } from '_app/socket';
import { SocketNotifier } from '_app/utils';

import { PollTimerService } from './pollTimer.service';

export class PollService extends BaseService {
  public streamMessage = streamMessageModel;
  public userModel = userModel;
  public pollQuestion = pollQuestionModel;
  public pollAnswer = pollAnswerModel;
  public pollVote = pollVoteModel;
  static _sharedInstance: PollService = null;

  constructor() {
    super('poll-service');
  }

  public static get Instance() {
    if (!PollService._sharedInstance) {
      PollService._sharedInstance = new PollService();
    }
    return PollService._sharedInstance;
  }

  public async createPoll(data: PollCreateDto, userId: string, entityType: PollEntityType) {
    const poll = await this.pollQuestion.create({
      ...data,
      creator: userId,
      entityType,
      answers: undefined,
    });
    const answers = data.answers?.map((item) => {
      return {
        text: item.text,
        order: item.order || 0,
        poll: poll.id,
      };
    });
    await this.pollAnswer.insertMany(answers);

    const result = await this.getPollById(poll.id);

    return result;
  }

  public async updatePoll(pollId: string, data: UpdatePollDto, userId: string) {
    const poll = await this.pollQuestion.findOne({ _id: pollId, creator: userId }).populate({
      path: 'voteInfo',
      select: 'pollAnswer user',
      populate: { path: 'userInfo', select: 'id firstName lastName photoUrl' },
      strictPopulate: false,
    });

    if (!poll || poll?.active || poll?.voteInfo?.length > 0) {
      throw new HttpException(404, 'The poll is currently not editable');
    }

    poll.text = data.text;
    poll.time = data.time;
    await poll.save();

    if (data.answers?.length > 0) {
      const answers = data.answers?.map((item) => {
        return {
          _id: item.id || new mongoose.Types.ObjectId(),
          text: item.text,
          order: item.order || 0,
          poll: poll.id,
        };
      });
      await this.pollAnswer.deleteMany({ poll: pollId });
      await this.pollAnswer.insertMany(answers);
    }

    const result = await this.getPollById(poll.id);

    return result;
  }

  public async getPollById(id: string) {
    return await this.pollQuestion.findById(id).populate([
      { path: 'creator' },
      {
        path: 'answers',
        select: 'id text votes',
        strictPopulate: false,
        populate: [{ path: 'votes' }],
      },
      {
        path: 'voteInfo',
        select: 'pollAnswer user',
        populate: { path: 'userInfo', select: 'id firstName lastName photoUrl' },
        strictPopulate: false,
      },
    ]);
  }

  public async removePoll(pollId: string, userId: string) {
    const pollQuestion = await this.pollQuestion.findOne({ _id: pollId, creator: userId });
    if (!pollQuestion || pollQuestion?.active) {
      throw new HttpException(404, 'The poll is currently not editable');
    }

    await this.pollQuestion.findByIdAndDelete(pollId, { returnOriginal: true });
    await this.pollAnswer.deleteMany({ poll: pollId });
    await this.pollVote.deleteMany({ pollQuestion: pollId });
    return;
  }

  public async syncVoteCount(data: PollVoteDto) {
    const pollQuestion = await this.pollQuestion.findById(data.poll);
    const count = await this.pollVote.countDocuments({ pollQuestion: data.poll, pollAnswer: data.answer });
    await this.pollAnswer.findByIdAndUpdate(data.answer, { votes: count }, { new: true });
    const pollRoomId = `${ROOM_TYPE.STREAM}/${pollQuestion.creator}`;
    await this.updatePollStatusToSocket(pollRoomId, data.poll, PollStatusEvent.VOTE);
  }

  public async addVote(data: PollVoteDto, userId: string) {
    if (await this.pollVote.findOne({ user: userId, pollQuestion: data.poll })) {
      throw new HttpException(404, 'Already voted');
    }

    const pollQuestion = await this.pollQuestion.findById(data.poll);
    if (!pollQuestion) {
      throw new NotFoundException('Poll');
    }

    if (!pollQuestion?.active) {
      throw new HttpException(404, 'Poll is not active');
    }

    if (!(await this.pollAnswer.findById(data.answer))) {
      throw new NotFoundException('Poll Answer');
    }

    const payload = { pollQuestion: data.poll, pollAnswer: data.answer, user: userId };
    await this.pollVote.findOneAndUpdate({ pollQuestion: data.poll, user: userId }, payload, {
      upsert: true,
      new: true,
    });
    this.syncVoteCount(data);
    return;
  }

  public async removeVote(data: PollVoteDto, userId: string) {
    const pollQuestion = await this.pollQuestion.findById(data.poll);
    if (!pollQuestion) {
      throw new NotFoundException('Poll');
    }

    if (!pollQuestion?.active) {
      throw new HttpException(404, 'Poll is not active');
    }

    await this.pollVote.findOneAndDelete({ pollQuestion: data.poll, user: userId });
    this.syncVoteCount(data);
    return;
  }

  public async getStreamPolls(page: number, limit: number, userId: string) {
    const query = this.pollQuestion
      .find({ creator: userId, entityType: PollEntityType.LIVE_STREAM })
      .skip((page - 1) * limit)
      .limit(limit);
    const total = await this.pollQuestion.find().merge(query).skip(0).limit(null).countDocuments();

    const messages = await query
      .populate([
        {
          path: 'answers',
          select: 'id text votes',
          strictPopulate: false,
          populate: 'votes',
        },
        {
          path: 'voteInfo',
          select: 'pollAnswer user',
          populate: { path: 'userInfo', select: 'id firstName lastName photoUrl' },
          strictPopulate: false,
        },
      ])
      .sort({ createdAt: -1 });

    return {
      data: messages || [],
      page: Number(page),
      limit: Number(limit),
      total,
    };
  }

  public async updatePollStatus(poll: string, status: boolean, userId: string) {
    const pollQuestion = await this.pollQuestion.findById(poll);
    if (pollQuestion.creator?.toString() !== userId) {
      throw new HttpException(404, 'You are not allowed to perform this action.');
    }

    if (pollQuestion.active && status) {
      throw new HttpException(404, 'Poll is currently active.');
    }
    if (!pollQuestion.active && !status) {
      throw new HttpException(404, 'Poll is currently inactive.');
    }

    if (
      await this.pollQuestion.findOne({
        _id: { $ne: poll },
        creator: userId,
        entityType: PollEntityType.LIVE_STREAM,
        active: true,
      })
    ) {
      throw new HttpException(404, 'Another poll is active.');
    }

    const pollRoomId = `${ROOM_TYPE.STREAM}/${pollQuestion.creator}`;
    pollQuestion.active = status;
    await pollQuestion.save();

    if (!status) {
      await this.updatePollStatusToSocket(pollRoomId, pollQuestion.id, PollStatusEvent.STOP);
      return;
    }

    if (pollQuestion.time) {
      // Start poll timer if timer poll
      new PollTimerService(pollQuestion.time, {
        onStart: async () => {
          await this.updatePollStatusToSocket(pollRoomId, pollQuestion.id, PollStatusEvent.START);
        },
        onEnd: async () => {
          pollQuestion.active = false;
          await pollQuestion.save();
          await this.updatePollStatusToSocket(pollRoomId, pollQuestion.id, PollStatusEvent.STOP);
        },
      });
    } else {
      // Start no timer poll
      await this.updatePollStatusToSocket(pollRoomId, pollQuestion.id, PollStatusEvent.START);
    }

    return;
  }

  public async updatePollStatusToSocket(roomId: string, pollId: string, status: PollStatusEvent) {
    const poll = await this.getPollById(pollId);
    if (status === PollStatusEvent.VOTE) {
      SocketNotifier.notifyPollUpdateEvent(roomId, poll);
      return;
    }
    const isStart = status === PollStatusEvent.START;
    const payload = {
      stream: roomId,
      message: isStart ? 'started a Poll' : 'stopped a poll',
      draftContent: isStart ? 'started a Poll' : 'stopped a poll',
      type: MESSAGE_TYPE.TEXT,
      sender: poll.creator,
      createdAt: new Date(),
      updatedAt: new Date(),
      data: poll,
      id: new mongoose.Types.ObjectId(),
    };

    if (status === PollStatusEvent.START) {
      SocketNotifier.notifyPollStartEvent(roomId, payload);
    } else if (status === PollStatusEvent.STOP) {
      SocketNotifier.notifyPollStopEvent(roomId, payload);
    }
  }

  public async updatePollAnswer(pollId: string, text: string, order: number, id: string) {
    await this.pollAnswer.findOneAndUpdate({ _id: id, poll: pollId }, { text, order }, { upsert: true });
  }
}
