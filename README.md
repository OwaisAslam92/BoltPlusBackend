# Bolt Global Backend

## Introduction

Node.js(>=14.x) project with express, monogoose typescript

## Installation

```
$ git clone
$ cd api
$ yarn
$ cp .env.example .env (or .env.prod for prod env)
set necessary env variables on .env // ask Admin for env variables
```

Using docker for dev(local)

```
docker system prune -f && docker-compose up --build -d && docker system prune -f
```

## Running Local Api (using .env file in ./api/, PORT: 5001)

```
$ cd api
$ yarn start
```

## Building and Running Dev Server

```
$ cd /{PROJECT_ROOT}
$ yarn run build
$ yarn start
```

## Enviroment variables

### Doppler Setup

To ensure environment variable synchronization, we use [Doppler](https://www.doppler.com/). Here's how to set it up:

1. Install Doppler CLI:

   Follow the instructions to install Doppler CLI from [here](https://docs.doppler.com/docs/install-cli).

2. Login to Doppler:

   After installation, log in to Doppler using the following command:

   ```bash
   doppler login
   ```

### Setup Doppler for your project:

Run the following command inside your project directory to connect Doppler with your local environment:

```bash
doppler setup
```

Select the `bolt-backend` project and the appropriate environment

| Environemnt | Slug |
| ----------- | ---- |
| Development | dev  |
| Staging     | stg  |
| Production  | prd  |
| Test        | test |
