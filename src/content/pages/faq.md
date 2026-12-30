---
title: Frequently asked questions
description: Answers about %NAME%: whether you can use it now, how it works with Mastodon, what it costs, which license it uses and who is responsible for content.
heading: Questions and answers
---
## What is %NAME%?

%NAME% is an open source audio platform in the style of SoundCloud that you can host yourself. People upload tracks, listen, and comment on moments in the waveform. Servers connect to each other and to the wider fediverse through ActivityPub.

## What makes it different?

The conversation on the waveform is shared between servers. When someone on another %NAME% server comments on second 18 of your track, the comment appears at second 18 on your server too. On Mastodon the same comment reads as a normal reply that starts with the time. Someone there can also start their own reply with a time, and it is pinned to that second of your waveform. [How a timed comment travels](/how-it-works/#how-a-timed-comment-travels)

## Can I use it today?

Yes, on [your own server](/self-hosting/). [Version %VERSION%](%RELEASEURL%) is an early release: it works and is tested, but few people have used it yet, so expect changes. To look around first, open the [live demo](%DEMO%). You can listen to public tracks there without an account; sign-ups are closed. The [features page](/features/) lists what works, and the [roadmap](/roadmap/) what is planned.

## Does it work with Mastodon?

Yes. Someone on Mastodon can follow an artist on a %NAME% server, play tracks in their timeline, and reply, with the reply appearing as a comment on the track. This was tested with a real Mastodon 5.0 server on a private network. GoToSocial and Funkwhale work in part: GoToSocial cannot show tracks, and from Funkwhale you can follow channels but not the other way round.

## Can I follow or comment with the account I already have?

Yes. Search for the artist's address on your own server and follow or reply from there. There is also a shorter way: type your handle on the sign-in page of a %NAME% server, and your own server opens the artist or track. We tested this between %NAME% servers. With a real Mastodon 5.0, each server finds the right page on the other, but we have not followed anyone that way yet.

## Can I bring the people I follow?

Yes. You can import the list of people you follow as a CSV file in the format that Mastodon uses, and export it the same way. Moving a whole account with its followers is [on the roadmap](/roadmap/).

## Can artists see how often they are played?

Each track shows its number of plays. A statistics page also shows plays for each day and the most played tracks, and only the artist sees it. It keeps a number for each track and day, and nothing about who listened.

## Do I need to run a server?

No. You will be able to join a server that someone else runs, in the same way that people join a Mastodon server. Running your own gives you full control over the rules and the storage.

## What does it cost?

The software is free. Running a server costs whatever you pay for hosting, storage and a domain name.

## Which license does it use?

%LICENSE%. You may use, change and share the software. If you run a changed version as a public service, you must offer its source code to the people who use it.

## Can I move my tracks from SoundCloud?

There is no import tool. Once you have an account on a server, you can upload the original files of any tracks you own.

## Who is responsible for what people upload?

The person or group that runs each server. They set the rules, handle reports and decide which other servers to connect with.

## Is %NAME% connected to SoundCloud?

No. %NAME% is an independent project and is not affiliated with or endorsed by SoundCloud.

## Was it written with AI?

Yes. Most of the code was written with AI (Claude), directed and tested by Tigran. The code is public, so anyone can check it, and [problems can be reported on GitHub](%REPOSITORY%/issues).

## Where can I ask a question?

In [Discussions on GitHub](%REPOSITORY%/discussions). You can also share ideas there. You need a GitHub account to write, but not to read.

## What is it built with?

TypeScript on Node.js, with the Hono web framework, the Fedify library for ActivityPub, PostgreSQL for data and ffmpeg for audio processing.
