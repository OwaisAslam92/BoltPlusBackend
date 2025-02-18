FROM node:16.17.0

RUN apt-get update \
  && apt-get install -y chromium \
  fonts-ipafont-gothic fonts-wqy-zenhei fonts-thai-tlwg fonts-kacst fonts-freefont-ttf libxss1 \
  --no-install-recommends

LABEL version="1.0"
LABEL description="This is the base docker image for the Bolt Global API based on express + typescript."

WORKDIR /app

COPY ["package.json", "yarn.lock", "tsconfig.json", "./"]
RUN ls
RUN yarn
COPY . .
RUN yarn run build

EXPOSE 5000

CMD ["yarn", "run", "prod"]
