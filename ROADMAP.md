# UniHub: order of work

What we build, in which order, and when we move on. Current state and open problems: `STATUS.md`. What the product is: `brain/product.md`. Marketing and talks with universities: `private/strategy.md` (not in git).

**Status: proposed by the agent 2026-12-22. Saba has not approved the order yet.**

Rules:
- One stage at a time. Move on when the "Done when" line is true, not when a date passes.
- A new idea goes under "Later", not into the current stage.
- SABA = only Saba can do it. AGENT = an agent does it, with Saba's yes before a release.

## Stage 1: make what we have work
1. **Move sign-in to `unihub.ge`** and redirect the old address. AGENT, after Saba's yes. It doesn't have to wait for the store's review of extension 1.2.4: until it passes, only the extension's 6 users lose grades and payments.
2. **Lectures:** a new Google key (SABA: `node scripts/get-refresh-token.js`), then check the new lecture file and refresh the subject map (AGENT).
3. **Exam reminders:** release `feat/exam-reminders` after step 1. SABA does the four steps in `STATUS.md` on that branch.
4. **Security and updates:** update the main packages and do the open items in `private/notes/`. AGENT.
5. **Counting and errors:** switch on page views and error reports (`docs/monitoring.md`). SABA signs in, AGENT sets up.
6. **Tidy:** merge the open branches, delete them, cut `STATUS.md` down to today's state. AGENT.

**Done when:** a student on a phone signs in at `unihub.ge`, sees lectures and exams, and gets a reminder the next morning. We can see how many people come.

## Stage 2: first real Agruni users
1. **Exam page without sign-in:** pick a group, see its exams, share the link. The exam sheets are public, so no private data is involved. AGENT.
2. **A feedback button** that needs one tap. AGENT.
3. **Watch 5 students use it** on their own phones and write down where they get stuck. SABA.
4. **Share it in the group chats** (`private/strategy.md`). SABA.

**Done when:** 100 different Agruni students used it in one week, and some came back the next week without a push from us.

## Stage 3: Free University
Free University uses the same EMIS site as Agruni (`emis.freeuni.edu.ge` leads to `emis.campus.edu.ge`), and its exams are already in our data.
1. Find one Free University student who will test. SABA.
2. Allow `@freeuni.edu.ge` sign-in, its group codes and its faculties. AGENT.
3. Find its lecture source. Not known yet.
4. Test grades and payments with that student. The API should be the same; not tested.
5. Move everything that differs per university into one settings file, so a third one is a new entry and not a rewrite. AGENT.

**Done when:** a Free University student gets the same value as an Agruni student.

## Stage 4: community around the timetable
1. **Notes ("conspects"):** the code exists, but whether it works live is not checked. Before promoting it: files behind sign-in, a report button, a size limit per student, a rule about copyrighted slides. AGENT.
2. **A page per subject and per group:** notes, links, announcements, exam dates in one place. Students join by group automatically.
3. **Comments** on notes and announcements.

**Done when:** students other than Saba upload notes every week.

## Stage 5: grades on the phone
The Chrome extension works on computers, and Chrome on phones does not run it. Idea: connect once on a computer, then see the last saved grades on the phone. This means we would store grades, so it needs Saba's decision, encryption, a delete button and a new privacy text.

## Stage 6: AI
1. **UniHub as a connector for the student's own Claude** (MCP, a standard way to give an AI tool access to an app): "when is my next exam?", "summarise the notes for subject X". The student's own account pays, not us. ChatGPT's free plan does not seem to allow this; check its rules then.
2. **A helper inside UniHub** only when money for it exists. Every question costs us.

## Later (not now, and why)
- **Private messages and group chat:** students already have Messenger. An empty chat looks dead, and it needs moderation. Decide again after stage 4.
- **Email inbox:** reading Gmail from our server needs a yearly outside security check by Google's rules. A link to Gmail does the job.
- **A phone app in the stores:** the site can already be installed on the home screen.
- **A third university:** after stage 3. Ilia State's new places were cut from 3,828 to 300 in 2026, so TSU looks better.
- **Official access from universities (API):** ask when the numbers from stages 2 and 3 can speak for us.
