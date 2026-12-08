---
version: 1
slug: "documents-html"
primary_target: "documents.html"
related_targets: ["index.html","projects.html","about.html","experience.html"]
---

# Documents directory (and the shared site shell)

Scope: documents.html is the primary surface; the same world carries index, about, projects, experience through the shared style.css. Visitor mode: Operate (find one document, open it).

Audience and job: professors and school staff looking for one specific activity, quiz, exam, or certificate; they need to find it, see what it is, and open it in the browser. Constraint: all content comes from Firestore; static HTML/CSS/JS on GitHub Pages; the admin add/edit/delete flow and in-page viewer must keep working.

## Direction contract

THESIS: The directory is the faculty filing cabinet: each category is a tabbed manila folder, each document a sheet filed inside showing its real first page and a dated RECEIVED stamp. It refuses the dark developer-portfolio with neon accent and a plain text list of links.

OWN-WORLD: Bright office paper ground (#f6f6f2; amended from #fbf8f0 because office copier paper is a cool white sheet, not cream), manila folder field (#efd9a3) with darker kraft tabs (#d9b77c), near-black ink (#1d1a14), violet stamp ink (#5b3c8c) used only for stamps, selection and focus. Work Sans for everything; Courier Prime only inside stamps. Square sheets on the folder, 10px-radius tabs only.

STORY: The visitor sees the folders, picks one or types in search, recognises the document by its first-page preview and title, opens it in the viewer, and can download it.

FIRST VIEWPORT: Top bar with name, nav and Admin. Left "Documents" at 56px, right a 520px search field. Below, a row of folder tabs (five categories plus All) with counts, the active tab joined to a manila folder field holding a 4-column grid of white document sheets, each a 150px first-page preview, title, subtitle, and a rotated violet RECEIVED <date> stamp. Primary action: clicking a sheet opens the viewer.

FORM: Faculty Submission Folders, my top-ranked grounded candidate (position 1), chosen by the user over the assigned course catalog; seed:90c8b91054bba6bc.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
