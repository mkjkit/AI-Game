from django.core.management.base import BaseCommand
from django.db import transaction

from apps.learning_content.models import (
    Chapter, CodingChallenge, Course, Flashcard, LearningArea, LearningMaterial, Question, Topic,
)


CURRICULUM = [
    ("Introduction to HTML", "Understand webpages, HTML, tags and document structure", [
        ("What is HTML?", "HTML stands for HyperText Markup Language. It describes the structure and meaning of webpage content. Browsers read HTML and display headings, paragraphs, links, images and other elements.", "explanation", ""),
        ("How a webpage works", "A browser requests a document, reads its HTML markup and builds the page structure. HTML describes content; CSS controls presentation; JavaScript adds behaviour.", "explanation", ""),
        ("Your first HTML document", "Create a file named index.html. Start with the HTML5 doctype, an html element, a head section with a title, and a body containing visible content.", "code_example", "<!DOCTYPE html>\n<html>\n<head>\n  <title>My First Page</title>\n</head>\n<body>\n  <h1>Hello, world!</h1>\n  <p>My first webpage.</p>\n</body>\n</html>"),
    ], [
        ("What does HTML stand for?", "HyperText Markup Language."),
        ("What is HTML used for?", "To describe the structure and meaning of webpage content."),
        ("Which part of an HTML document contains visible page content?", "The body element."),
    ]),
    ("HTML document structure", "Build valid HTML pages using the standard document skeleton", [
        ("DOCTYPE declaration", "The <!DOCTYPE html> declaration tells the browser to use modern HTML standards mode. It is placed at the top of the document.", "code_example", "<!DOCTYPE html>"),
        ("The html, head and body elements", "The html element is the root. The head contains metadata and linked resources. The body contains the content shown in the page.", "code_example", "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <title>About Me</title>\n</head>\n<body>\n  <h1>About Me</h1>\n</body>\n</html>"),
        ("Metadata and page title", "Use meta charset=\"UTF-8\" for character encoding and a viewport meta tag for responsive layouts. The title element names the page in the browser tab.", "code_example", "<meta charset=\"UTF-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n<title>My Website</title>"),
    ], [
        ("Which declaration identifies an HTML5 document?", "<!DOCTYPE html>"),
        ("Where is the page title written?", "Inside the head element, using title."),
        ("Which element is the root of an HTML document?", "html."),
    ]),
    ("Text, headings and paragraphs", "Organise page text with semantic heading and paragraph elements", [
        ("Headings from h1 to h6", "HTML provides six heading levels. Use h1 for the main page heading and nested heading levels for sections. Choose levels by document structure, not by their default visual size.", "code_example", "<h1>My School</h1>\n<h2>Science Department</h2>\n<h3>Physics</h3>"),
        ("Paragraphs and line breaks", "Use p for a paragraph. Use br only when a line break is part of the content, such as an address or poem. Separate paragraphs with separate p elements.", "code_example", "<p>HTML structures content.</p>\n<p>Each paragraph is a separate thought.</p>"),
        ("Emphasis and importance", "Use strong for important text and em for emphasis. These semantic elements communicate meaning to browsers and assistive technologies.", "code_example", "<p><strong>Important:</strong> Save your work.</p>\n<p>This is <em>really</em> useful.</p>"),
    ], [
        ("How many heading levels does HTML provide?", "Six: h1 through h6."),
        ("Which element represents a paragraph?", "p."),
        ("Which element marks strong importance?", "strong."),
    ]),
    ("Links and navigation", "Connect pages and resources with hyperlinks", [
        ("The anchor element", "The a element creates a hyperlink. Its href attribute gives the destination. Link text should describe where the link goes.", "code_example", "<a href=\"https://example.com\">Visit Example</a>"),
        ("Relative and absolute URLs", "An absolute URL includes the full address. A relative URL points to a file or location relative to the current page, such as about.html or pages/contact.html.", "code_example", "<a href=\"about.html\">About</a>\n<a href=\"https://www.example.com\">External website</a>"),
        ("Email and in-page links", "Use mailto: to create an email link. Give an element an id and link to it with a hash fragment to navigate within the same page.", "code_example", "<a href=\"mailto:hello@example.com\">Email us</a>\n<a href=\"#contact\">Go to contact</a>\n<h2 id=\"contact\">Contact</h2>"),
    ], [
        ("Which attribute specifies a link destination?", "href."),
        ("What is a relative URL?", "A path interpreted relative to the current document or site location."),
        ("Which URL scheme opens an email link?", "mailto:."),
    ]),
    ("Images and media", "Add images and understand accessible alternative text", [
        ("Adding an image", "Use img with src for the image file and alt for meaningful alternative text. The img element is a void element and does not need a closing tag.", "code_example", "<img src=\"school.jpg\" alt=\"Students reading in a library\">"),
        ("Image size and formats", "Use width and height attributes to reserve layout space. Common web formats include JPEG, PNG, SVG and WebP. Choose an appropriate format and optimise image size.", "explanation", ""),
        ("Audio and video", "The audio and video elements can embed media. The controls attribute provides browser playback controls. Provide fallback text and captions where appropriate.", "code_example", "<video controls width=\"480\">\n  <source src=\"lesson.mp4\" type=\"video/mp4\">\n  Your browser does not support video.\n</video>"),
    ], [
        ("Which attribute provides alternative text for an image?", "alt."),
        ("Does img require a closing tag?", "No. It is a void element."),
        ("Which attribute displays built-in audio or video controls?", "controls."),
    ]),
    ("Lists in HTML", "Present ordered, unordered and description lists", [
        ("Unordered lists", "Use ul for a bulleted list and li for each list item. Lists group related items and improve readability.", "code_example", "<ul>\n  <li>HTML</li>\n  <li>CSS</li>\n  <li>JavaScript</li>\n</ul>"),
        ("Ordered lists", "Use ol when sequence or ranking matters. Each entry is an li element. The browser numbers the items by default.", "code_example", "<ol>\n  <li>Open the editor</li>\n  <li>Create index.html</li>\n  <li>Open it in a browser</li>\n</ol>"),
        ("Description lists", "Use dl with dt for a term and dd for its description. This is useful for glossaries and question-answer style information.", "code_example", "<dl>\n  <dt>HTML</dt>\n  <dd>Structures webpage content.</dd>\n</dl>"),
    ], [
        ("Which element creates a bulleted list?", "ul."),
        ("Which element creates a numbered list?", "ol."),
        ("Which element represents one list item?", "li."),
    ]),
    ("Tables", "Represent structured data with accessible HTML tables", [
        ("Table rows and cells", "Use table as the container, tr for rows, th for header cells and td for data cells. Use tables for tabular data, not page layout.", "code_example", "<table>\n  <tr><th>Name</th><th>Class</th></tr>\n  <tr><td>Asha</td><td>9</td></tr>\n</table>"),
        ("Table sections and captions", "Use caption to describe a table. thead groups header rows, tbody groups data rows and tfoot groups summary rows.", "code_example", "<table>\n  <caption>Class strength</caption>\n  <thead><tr><th>Class</th><th>Students</th></tr></thead>\n  <tbody><tr><td>9</td><td>32</td></tr></tbody>\n</table>"),
        ("Spanning rows and columns", "Use colspan to make a cell span columns and rowspan to make it span rows. Keep complex tables understandable and provide clear headers.", "code_example", "<td colspan=\"2\">Combined cell</td>"),
    ], [
        ("Which element defines a table row?", "tr."),
        ("Which element defines a header cell?", "th."),
        ("Which attribute makes a cell span multiple columns?", "colspan."),
    ]),
    ("Forms and input controls", "Collect user information with HTML forms", [
        ("Form, label and input", "The form element groups controls for submitting information. Associate each label with its input using matching for and id values. The name attribute identifies submitted data.", "code_example", "<form>\n  <label for=\"student-name\">Name</label>\n  <input id=\"student-name\" name=\"studentName\" type=\"text\">\n</form>"),
        ("Common input types", "Common input types include text, email, password, number, date, checkbox and radio. Select a type that matches the expected information.", "code_example", "<input type=\"email\" name=\"email\">\n<input type=\"number\" name=\"age\">\n<input type=\"date\" name=\"dob\">"),
        ("Buttons, select and textarea", "Use button for actions, select and option for a drop-down list, and textarea for multi-line text. Required can indicate a field that must be completed.", "code_example", "<label for=\"message\">Message</label>\n<textarea id=\"message\" name=\"message\"></textarea>\n<button type=\"submit\">Send</button>"),
    ], [
        ("Which element groups form controls?", "form."),
        ("Why should a label be associated with an input?", "It improves usability and accessibility, including for assistive technology."),
        ("Which input type is suitable for an email address?", "email."),
    ]),
    ("Semantic HTML", "Use meaningful elements to describe page regions", [
        ("Header, nav and main", "header introduces a page or section. nav contains major navigation links. main identifies the primary content of the document and should generally appear once.", "code_example", "<header><h1>My Site</h1></header>\n<nav><a href=\"/\">Home</a></nav>\n<main><p>Main content</p></main>"),
        ("Sections and articles", "section groups thematically related content, usually with a heading. article is a self-contained composition that could stand independently, such as a news story or blog post.", "code_example", "<section>\n  <h2>News</h2>\n  <article><h3>Science Fair</h3><p>Our school hosted a fair.</p></article>\n</section>"),
        ("Footer and accessibility", "footer contains information about its page or section, such as author or copyright details. Semantic structure helps people and machines understand a page.", "explanation", ""),
    ], [
        ("Which element identifies the primary page content?", "main."),
        ("Which element is suitable for major navigation links?", "nav."),
        ("What is one benefit of semantic HTML?", "It communicates content structure and improves accessibility and maintainability."),
    ]),
    ("HTML best practices and mini project", "Validate and combine HTML concepts in a small webpage", [
        ("Good HTML habits", "Use lowercase element and attribute names, quote attribute values, indent nested elements consistently, use unique ids and write meaningful alt text. Prefer semantic elements over generic containers when they describe the content.", "key_points", ""),
        ("Validate and debug", "Check that elements are properly nested, attributes are spelled correctly and required closing tags are present. Use browser developer tools and an HTML validator to find structural problems.", "explanation", ""),
        ("Mini project: personal profile page", "Create a profile page with a heading, profile image and alt text, introduction paragraph, list of interests, useful links and a contact form. Use semantic header, main, section and footer elements.", "code_example", "<!DOCTYPE html>\n<html lang=\"en\">\n<head><meta charset=\"UTF-8\"><title>My Profile</title></head>\n<body>\n  <header><h1>My Profile</h1></header>\n  <main>\n    <section><h2>About me</h2><p>Hello! I am a student.</p></section>\n    <section><h2>My interests</h2><ul><li>Science</li><li>Art</li></ul></section>\n  </main>\n  <footer>Made by me</footer>\n</body>\n</html>"),
    ], [
        ("Why should images have meaningful alt text?", "So their purpose or information is available when images cannot be seen, including to screen-reader users."),
        ("What should you check when debugging HTML?", "Element nesting, closing tags, attribute spelling and document structure."),
        ("Name two semantic HTML elements.", "Examples include header, nav, main, section, article and footer."),
    ]),
]


class Command(BaseCommand):
    help = "Create or update the beginner HTML course and its chapter learning materials."

    @transaction.atomic
    def handle(self, *args, **options):
        area, _ = LearningArea.objects.update_or_create(
            name="Web Development",
            defaults={"description": "Learn how websites are structured and built.", "icon": "🌐", "order": 2, "published": True, "archived": False},
        )
        course, _ = Course.objects.update_or_create(
            learning_area=area,
            title="HTML for School Students",
            defaults={"description": "A beginner-friendly, chapter-wise introduction to HTML and webpage creation.", "target_grade": "6-12", "difficulty": Course.Difficulty.BEGINNER, "order": 1, "published": True, "archived": False},
        )
        for number, (title, description, lessons, cards) in enumerate(CURRICULUM, start=1):
            chapter, _ = Chapter.objects.update_or_create(
                course=course, chapter_number=number,
                defaults={"title": title, "description": description, "order": number, "published": True, "archived": False},
            )
            topic, _ = Topic.objects.update_or_create(
                chapter=chapter, title=title,
                defaults={"description": description, "order": 1, "published": True, "archived": False},
            )
            for order, (lesson_title, body, kind, code) in enumerate(lessons, start=1):
                LearningMaterial.objects.update_or_create(
                    topic=topic, title=lesson_title,
                    defaults={"material_type": kind, "content": body, "code": code, "difficulty": LearningMaterial.Difficulty.BEGINNER, "order": order, "published": True, "archived": False},
                )
            # Reuse the other chapter answers as distractors so every chapter
            # has a complete four-option MCQ set. Keep the correct answer first
            # for deterministic seeding; the UI still renders radio choices.
            chapter_answers = [item_answer for _, item_answer in cards]
            for order, (question, answer) in enumerate(cards, start=1):
                Flashcard.objects.update_or_create(
                    topic=topic, question=question,
                    defaults={"answer": answer, "hint": "", "order": order, "published": True, "archived": False},
                )
                distractors = [
                    candidate for candidate in chapter_answers
                    if candidate.strip().casefold() != answer.strip().casefold()
                ]
                options = [answer] + distractors[:3]
                Question.objects.update_or_create(
                    topic=topic, question_text=question,
                    defaults={
                        "question_type": Question.QuestionType.MCQ,
                        "options": options,
                        "correct_answer": {"answer": answer},
                        "explanation": answer,
                        "difficulty": Question.Difficulty.BEGINNER,
                        "default_marks": 1,
                        "published": True,
                        "archived": False,
                    },
                )

            CodingChallenge.objects.update_or_create(
                topic=topic,
                title=f"Build a mini webpage: {title}",
                defaults={
                    "problem_statement": f"Create a small webpage about the topic '{title}'. Include a meaningful page title, a main heading, at least two paragraphs, and one suitable semantic HTML element. Keep the document structure valid.",
                    "input_description": "No input is required. Build the page using HTML elements.",
                    "output_description": "A valid HTML webpage that can be opened in a browser.",
                    "starter_code": """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>My Webpage</title>
</head>
<body>
  <!-- Write your HTML here -->
</body>
</html>""",
                    "hints": ["Start with the HTML5 document structure.", "Use semantic elements where they make sense.", "Check that elements are correctly nested."],
                    "test_cases": [],
                    "difficulty": "beginner",
                    "order": 1,
                    "published": True,
                    "archived": False,
                },
            )
        self.stdout.write(self.style.SUCCESS(
            f"HTML course ready: {len(CURRICULUM)} chapters, "
            f"{sum(len(item[2]) for item in CURRICULUM)} lessons, "
            f"{sum(len(item[3]) for item in CURRICULUM)} flashcards."
        ))
