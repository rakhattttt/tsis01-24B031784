# Reflection (400-600 words)

## From first prompt to launch

My first prompt did not ask for code at all. I asked the agent to plan: audience, risks, requirements and a backlog. The draft was useful but I changed its main idea. It proposed one long page and no contact form; I chose four pages and a form, because the brief asks for language switching on every main page and for translated validation messages, and both become real, testable requirements only with several pages and a form.

The second prompt generated the whole first version from my AGENTS.md, requirements and diagrams. I told the agent not to invent anything about me, and it used visible placeholders instead. This was the most important decision of the project: the code came from AI, but every fact on the site came from me. Where I had nothing to show, for example awards or clubs, the site now says so honestly instead of listing invented ones.

After that the work changed from writing code to checking it. The test agent wrote seventeen browser tests and even noticed that one of its own tests could never fail. The pixel-art theme came later, because I want to become a game developer and wanted the site to look like it. The review agent then found two real problems I had missed: the mobile menu was hard to use with a keyboard, and my projects had no links even though a test claimed to check them.

## What I verified

I did not trust "it works" from any agent. For every change I re-ran the full test suite myself and looked at screenshots of all pages in three languages on a laptop width and a phone width. For the two review bugs, I ran the new tests against the old code first to see them fail, and only then against the fixed code. I checked every translation key in all three dictionaries with a script, read the Kazakh and Russian text myself, and searched the source for insecure links and phone numbers. I also rejected review findings that were wrong: the agent thought my university e-mail address was a typo, but that spelling is real.

## Remaining limitations

The tests run only in Chromium, because other browsers could not be downloaded in my environment, so other browsers were checked by hand: a friend tested the site in Chrome on an iPhone (which uses Safari's WebKit engine) and in Edge. The free host adds a bot check and may set a technical cookie that I do not control. Without JavaScript the site is shown in English only. The contact form depends on the visitor having an e-mail app. Most of my own projects are still not public, so the projects section is small.

## Next improvement

The next step is a real project page: publishing the Smart Campus code and one of my Unreal Engine game prototypes with screenshots and a short video, so that the projects section shows game-development skills and not only coursework. After that I would generate the three language versions as separate static pages at build time, so that search engines and visitors without JavaScript also get Kazakh and Russian.
