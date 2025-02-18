import { expect } from 'chai';
import 'reflect-metadata';

import { userModel, verificationModel } from '_app/models';

import { server } from '../../server';
import { cleanDatabase, connectDatabase, createApiAgent, disconnectDatabase } from '../helper';
import { defaultUser, testUsers } from '../samples';

const api = createApiAgent(server);

before(async () => {
  await connectDatabase();
  await cleanDatabase();
});
after(async () => {
  await disconnectDatabase();
});

let authToken: string = undefined;

describe('Auth API', () => {
  describe('/auth/register', () => {
    it('user register success with vaild signup info:200', async function () {
      const res = await api.post('/auth/register').send(defaultUser).expect(200);
      expect(res.body).have.property('token');
    });
    it('user register failure with duplicated user email:409', async function () {
      await api
        .post('/auth/register')
        .send({ ...testUsers[1], email: defaultUser.email })
        .expect(409);
    });
    it('user register failure with duplicated username:409', async function () {
      await api
        .post('/auth/register')
        .send({ ...testUsers[1], username: defaultUser.username })
        .expect(409);
    });
  });

  describe('/auth/login', () => {
    it('user login success with valid user info:200', async function () {
      const res = await api
        .post('/auth/login/')
        .send({ email: defaultUser.email, password: defaultUser.password })
        .expect(200);
      authToken = res.body.token;
      expect(res.body.user.email).to.equal(defaultUser.email);
    });
  });

  describe('/auth/emailExistCheck', () => {
    it('email check with with existing one:200', async function () {
      const res = await api.post('/auth/emailExistCheck/').send({ email: defaultUser.email });
      expect(res.body.exists).to.equal(true);
    });
    it('email check with with non-existing one:200', async function () {
      const res = await api.post('/auth/emailExistCheck/').send({ email: testUsers[1].email });
      expect(res.body.exists).to.equal(false);
    });
  });

  describe('/auth/userNameCheck', () => {
    it('username check with with existing one:200', async function () {
      const res = await api
        .post('/auth/userNameCheck/')
        // .set({ Authorization: `Bearer ${authToken}` })
        .send({ username: defaultUser.username });
      expect(res.body.exists).to.equal(true);
    });
    it('username check with with non-existing one:200', async function () {
      const res = await api
        .post('/auth/userNameCheck/')
        // .set({ Authorization: `Bearer ${authToken}` })
        .send({ username: testUsers[1].username });
      expect(res.body.exists).to.equal(false);
    });
  });

  describe('/auth/sendVerificationEmail', () => {
    it('send verification email with existing email:200', async function () {
      const res = await api.post('/auth/sendVerificationEmail/').send({ email: defaultUser.email });
      expect(res.body.success).to.equal(true);
    });
    it('send verification email with non-existing email:404', async function () {
      const res = await api.post('/auth/sendVerificationEmail/').send({ email: testUsers[1].email });
      expect(res.status).to.equal(404);
    });
  });

  describe('/auth/verifyEmail', () => {
    it('verify email with invalid email verification token:404', async function () {
      const res = await api.post('/auth/verifyEmail/').send({ token: 'wrong_token' });
      expect(res.status).equal(404);
    });
    it('verify email with valid email verification token:200', async function () {
      const emailTokenObject = await verificationModel.findOne({ email: defaultUser.email });
      const res = await api.post('/auth/verifyEmail/').send({ token: emailTokenObject?.token });
      expect(res.status).equal(200);
      const { emailVerified } = await userModel.findOne({ email: defaultUser.email });
      expect(emailVerified).equal(true);
      const deletedTokenObject = await verificationModel.findOne({ email: defaultUser.email });
      expect(deletedTokenObject).equal(null);
    });
    it('user should have emailVerified: true value after verification success', async function () {
      const { emailVerified } = await userModel.findOne({ email: defaultUser.email });
      expect(emailVerified).equal(true);
    });
    it('email verification success should remove the verification object', async function () {
      const deletedTokenObject = await verificationModel.findOne({ email: defaultUser.email });
      expect(deletedTokenObject).equal(null);
    });
  });

  describe('/auth/sendResetPasswordEmail/', () => {
    it('send password reset email:200', async function () {
      const res = await api.post('/auth/sendResetPasswordEmail/').send({ email: defaultUser.email });
      expect(res.body.success).to.equal(true);
    });
    it('send password reset with non-existing email:404', async function () {
      const res = await api.post('/auth/sendResetPasswordEmail/').send({ email: testUsers[1].email });
      expect(res.status).to.equal(404);
    });
  });
  describe('/auth/resetPassword/', () => {
    it('reset password with valid token:200', async function () {
      const tokenObject = await verificationModel.findOne({ email: defaultUser.email, type: 'reset-password' });
      const res = await api
        .post('/auth/resetPassword/')
        .send({ email: defaultUser.email, token: tokenObject.token, password: 'new-password' });
      expect(res.body.success).to.equal(true);
    });
    it('reset password success should remove the verification object', async function () {
      const deletedTokenObject = await verificationModel.findOne({ email: defaultUser.email, type: 'reset-password' });
      expect(deletedTokenObject).equal(null);
    });
    it('reset password with invalid or expired token:404', async function () {
      const res = await api
        .post('/auth/resetPassword/')
        .send({ email: defaultUser.email, token: 'dummy-token', password: testUsers[0].password });
      expect(res.status).equal(404);
    });
    it('user should be able to login successfully with updated password:200', async function () {
      const res = await api
        .post('/auth/login/')
        .send({ email: defaultUser.email, password: 'new-password' })
        .expect(200);
      authToken = res.body.token;
      expect(res.body.user.email).to.equal(defaultUser.email);
    });
  });
  // describe("/auth/resetPassword/", () => {
  //   it("reset password with valid token:200", async function () {
  //     const tokenObject = await verificationModel.findOne({ email: defaultUser.email, type: "reset-password" });
  //     const res = await api
  //       .post("/auth/resetPassword/")
  //       .send({ email: defaultUser.email, token: tokenObject.token, password: testUsers[0].password });
  //     expect(res.body.success).to.equal(true);
  //   });
  // });
});
