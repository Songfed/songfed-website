---
title: How audio federation works
description: How %NAME% uses ActivityPub to connect audio servers with each other and with Mastodon, and what happens to a track after you publish it.
heading: How audio federation works
---
%NAME% is a server that anyone can run. Each server has its own accounts, tracks and rules. Servers talk to each other over [ActivityPub](https://www.w3.org/TR/activitypub/), the open W3C standard that Mastodon, PeerTube and Pixelfed also use. Together, all of these servers are called the fediverse.

%NAME% is still in development. Federation between %NAME% servers works and is covered by tests. It was also tested with real Mastodon, GoToSocial and Funkwhale servers on a private network: Mastodon works both ways, the other two in part. The [features page](/features/) lists what works today.

## Every account has a fediverse address

An address has two parts, a username and a server, like an email address. If `mira` has an account on `music.example`, their address is `@mira@music.example`. Someone on another ActivityPub server can search for that address and follow it from the account they already have.

## What happens when you publish a track

1. You upload a file to your server. The server converts it to MP3 and measures it to draw the waveform.
2. The track appears on your profile.
3. Your server sends an ActivityPub `Create` activity to the servers where your followers have accounts.
4. The track shows up in your followers' timelines. The activity carries a link to the audio, so apps that support audio attachments can show a player.

## How a timed comment travels

Someone on another %NAME% server opens your track, clicks the waveform at 0:18 and writes a comment. This is what happens next:

1. Their server sends the comment to yours as an ordinary ActivityPub reply. The reply starts with the time, `0:18`, as a link to your track.
2. Your server recognises that link, takes the time out of the text, and pins the comment to second 18 of your waveform.
3. In apps that know nothing about waveforms, such as Mastodon, the same reply still makes sense. People read "0:18" followed by the comment.

It works in the other direction too. Someone on Mastodon can start a reply to your track with a time, such as `1:12 love this`, and your server pins it to that second.

## What comes back from Mastodon

| On Mastodon | On your track |
| --- | --- |
| Follow | A new follower |
| Reply | A comment |
| Reply that starts with a time, such as `1:12 love this` | A comment pinned to that second of the waveform |
| Favourite | A like |
| Boost | A repost |

## Acting from the server you are on

You can always search for an artist's address on your own server and follow from there. There is also a shorter way:

1. You find a track on a server where you have no account, and open its sign-in page.
2. You type your own handle, such as `@you@social.example`.
3. Your own server opens the same artist or track, and you follow, like or comment there.

This works when your server offers it, as Mastodon does. We tested it between %NAME% servers. With a real Mastodon 5.0, each server finds the right page on the other, but we have not followed anyone that way yet.

## Where the audio lives

The original file stays on the server where it was uploaded, and the artist decides whether listeners can download it. Other servers receive a description of the track and a link to the audio, and some of them keep a cached copy of the media.

## What federation cannot do

- **Deletion is a request.** When you delete a track, your server asks the other servers to delete their copies. A server that is offline or badly behaved may keep one.
- **Counts differ between servers.** Each server counts only the likes and reposts that reached it.
- **Apps vary.** Another app decides for itself how to display a track. Some show a player and some show a link.
