---
title: Self-hosting guide
description: Run your own %NAME% server with Docker Compose: what you need, the install commands, updates, backups, storage and how much disk space audio takes.
heading: Self-hosting
---
You can run %NAME% for yourself, for a label or for a whole community. There is no central server to sign up with, and no company between you and your listeners.

The steps below install [version %VERSION%](%RELEASEURL%) with Docker. It is an early release, so expect changes. We tested these steps over HTTPS on a private test address. The [live demo](%DEMO%) runs on a public domain and was installed with the guide for [Debian without Docker](%REPOSITORY%/blob/main/docs/DEBIAN.md).

## What you need

- **A Linux machine with Docker** and its Compose plugin. In a test that uploaded and converted a 460 MB file, the whole stack used about 310 MB of memory at its peak. We suggest 1 GB.
- **Disk space.** Allow about 3 GB for the software, plus your audio. Each track is stored twice: the original upload and an MP3 copy for listening.
- **A domain name** that points to the machine, with ports 80 and 443 open. It becomes part of every account's address. Choose carefully, because other servers remember it and it cannot change later.

## Install

1. Get the code.

   ```sh
   git clone --branch v%VERSION% %REPOSITORY%.git
   cd songfed
   ```

2. Copy the example settings, then set `DOMAIN` and `POSTGRES_PASSWORD` in `.env`.

   ```sh
   cp .env.example .env
   ```

3. Download and start the server. It comes as ready-made images for x86 and ARM machines. HTTPS certificates are set up for you.

   ```sh
   docker compose up -d
   ```

4. Create your administrator account. The command prints your password.

   ```sh
   docker compose exec server node src/cli.ts create-user yourname you@example.com --role admin
   ```

5. Open `https://` followed by your domain, and sign in.

Set `SMTP_URL` in `.env` if you want the server to send email. Without it, people can sign up but cannot reset a forgotten password themselves.

## Update

Read [what changed](%REPOSITORY%/releases) and make a backup. Then get the new version, here %VERSION%, and start it. The database is updated when the server starts.

```sh
git fetch --tags
git checkout v0.2.0
docker compose up -d
```

## Back up

Keep three things somewhere other than this machine: the database, the media and your `.env` file.

```sh
docker compose exec -T database pg_dump -U app -Fc app > database.dump
docker compose cp server:/data/media ./media-backup
```

Practice restoring before you need it. The restore steps are in `docs/SELF_HOSTING.md` in the source code.

## How much space audio takes

| Format | One hour of stereo audio |
| --- | --- |
| MP3 at 128 kbit/s | About 58 MB |
| MP3 at 320 kbit/s | About 144 MB |
| WAV, 16-bit at 44.1 kHz | About 635 MB |

To keep audio in S3-compatible storage instead of on the machine, fill in the `S3_` settings before the first upload. Files that are already on the machine are not moved.

## What a server is made of

| Part | Used for |
| --- | --- |
| Node.js 22.18 or later | Runs the server and the web app, both written in TypeScript |
| PostgreSQL 16 or later | Stores accounts, tracks, comments and follows |
| ffmpeg | Converts uploads and reads the audio for the waveform |
| Caddy | Handles HTTPS |

Redis is not needed.

## Before you open sign-ups

- Decide who can register, and write down your rules.
- Decide who handles reports, including reports about copyright. Whoever runs the server is responsible for what it hosts.
- Point an uptime monitor at `/readyz` on your domain. It answers 200 while the server and its database work.
- In the next version you can import a list of blocked servers as a CSV file in Mastodon's format. Read a list from someone else before you import it: people on your server lose their followers on every server in it.
