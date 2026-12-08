# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: professors and school staff at Cavite State University (and programme organisers) checking Neil's coursework outputs and certificates. They usually arrive looking for one specific item, such as a particular quiz, exam, activity, or certificate, and need to find it, open it, and confirm what it is quickly.

Secondary (not the design driver): recruiters looking at projects and experience.

## Product Purpose

A personal academic portfolio and live directory of Neil Francis Espinosa's Computer Science coursework (BS Computer Science, Cavite State University Silang, 2024 to expected 2028). Success: a visitor finds the document they came for in seconds and can view it in the browser without downloading.

## Positioning

A self-built, live academic directory: content is added by Neil through an admin login and appears instantly for every visitor, instead of a static PDF dump or a site-builder template.

## Operating Context

- Documents are grouped into Activities, Short quizzes, Long quizzes, Exams, and Certificates.
- Each document has a title, optional description, date, and optionally a file (PDF, DOC/DOCX, or image) hosted on Cloudinary.
- Files open in an in-page viewer (PDF and image inline; DOC/DOCX fall back to download / open in new tab).
- Neil logs in as admin (Google or email/password) to add, edit, and delete documents and projects.

## Capabilities and Constraints

- Stack: plain HTML/CSS/JS, no build step, ES modules from the Firebase CDN. Hosted on GitHub Pages from `main`.
- Data: Firebase Auth + Firestore (`records` collection with a `category` field, `projects` collection). Files and images on Cloudinary (unsigned upload preset).
- Pages: Home, About, Projects, Experience, Documents. All share one nav, footer, login modal, and stylesheet.
- No content may be hard-coded that should come from Firestore; empty states must look finished.

## Evidence on Hand

- Profile photo: `test.jpg`.
- Experience: Chief Events Officer, START-DOST (July 2026 to present); AI Solution Development Track intern, Eskwelabs Innovation Fellowship Cohort 11 (Aug 22 to Nov 21, 2026), built Advisor Console.
- Projects in Firestore: Cozy Palace Hotel and Restaurant (https://cozy-palace-six.vercel.app, https://github.com/neilfrfr/cozy-palace).
- Certificates in Firestore: 8 UiTM COIL Certificates of Participation (Algorithm Analysis and Optimization topics 1 to 4; Human Computer Interaction topics 1 to 4).
- No testimonials, grades, or awards are on hand; do not invent any.

## Product Principles

1. Find it fast: any document should be reachable by search or category in a couple of actions.
2. The work is the proof: show the real documents, not claims about them.
3. Live and honest: everything shown comes from real records; empty states say so plainly.
4. Academic record first, projects and experience second.
