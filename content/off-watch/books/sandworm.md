---
title: "Sandworm"
description: "The book that made me realize how little most people understand about what a cyberattack can actually do."
draft: false
comments: true
maturity: working
tags:
  - off-watch
  - books
date: 2026-12-03
aliases: []
book: "Sandworm"
author: "Andy Greenberg"
year: 2019
genre: "true story, cyber"
date_finished: 2026-12-03
rating: 9.5
---

Andy Greenberg's book on Sandworm, the Russian military hacking group behind the Ukrainian power grid attacks and NotPetya. If you've ever thought cybersecurity is just about passwords and phishing emails, read this.

**9.5/10**

## The Take

What I keep coming back to is how unprepared we are, and how unaware most people are of it. This isn't someone stealing credit cards. It's a hacking unit shutting off power in Ukraine in the middle of winter, then letting malware loose that ends up taking down companies on the other side of the world that had nothing to do with the fight.

It reads like a thriller without turning into a textbook, which is hard to pull off with this subject.

## What Stuck

Maersk. One of the biggest shipping companies in the world went dark from NotPetya, and what saved them was a single domain controller in Ghana that happened to be offline when the attack hit. That's luck, not a plan. A company that size was one power outage away from rebuilding from nothing.

I was in the Navy long enough to know the network isn't just IT, it's how the job gets done. Most people don't think of it that way until it's gone.

## What Did Not Land

I wanted more of the technical side, how the attackers moved around once they were in and what could have actually contained it. Greenberg keeps it high level so anyone can follow, which makes sense, but I was left wanting the next layer down.

## The CISSP Angle

Domain 7, Security Operations: business continuity and disaster recovery. Maersk had backups everywhere, but they all got wiped together, and the one copy that survived was an accident. A recovery plan you've never tested is a guess. If you can't say how long a restore takes (your RTO) and how much data you lose doing it (your RPO), you don't have a plan.

It's also a Domain 5 story. Active Directory was the keys to everything, and when it went, everything went with it.

## The Lesson

Backups you've never tried to restore from aren't really backups.

## Connections

- [[off-watch/books/midnight-in-chernobyl|Midnight in Chernobyl]] and [[off-watch/books/challenger|Challenger]] are about systems failing from the inside. Sandworm is what happens when somebody outside is actively looking for those weak spots.
- [[off-watch/books/reading-list|The Reading List]]
