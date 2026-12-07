# Computational Thinking & Problem Solving

An Olympiad-oriented learning course for students in Classes 6–10. The course develops mathematical reasoning, logical thinking, pattern recognition, algorithm design, decomposition, debugging and problem-solving skills before introducing programming-language-specific implementation.

## Course goals

- Build strong, transferable reasoning skills.
- Teach students to analyze unfamiliar problems systematically.
- Develop the ability to explain and justify a solution.
- Introduce algorithms and computational models without requiring prior coding knowledge.
- Progress from foundational puzzles to school-Olympiad and informatics-style challenges.

## Learner levels

| Level | Intended progression | Learning emphasis |
|---|---|---|
| Beginner | Foundation (typically Classes 6–7) | Clear concepts, visual reasoning, one- and two-step problems |
| Medium | Application (typically Classes 7–9) | Multi-step reasoning, combined concepts, constraints |
| Advanced | Olympiad (typically Classes 9–10) | Unfamiliar problems, proof/justification, algorithmic efficiency |

Class ranges are guidance, not hard restrictions. Students should progress through demonstrated mastery.

## Curriculum roadmap

The proposed course contains 12 modules and 48 chapters:

1. **Logical Reasoning** — logical statements; true/false and conditionals; AND/OR/NOT; deductive reasoning.
2. **Pattern Recognition** — number sequences; visual patterns; missing values; rule discovery.
3. **Mathematical Reasoning** — number properties; divisibility; prime/composite patterns; remainders and modular patterns.
4. **Algorithmic Thinking** — algorithms; step-by-step solutions; sequencing and decisions; algorithm efficiency.
5. **Flowcharts and Pseudocode** — flowchart notation; decisions; loops; writing and tracing pseudocode.
6. **Decomposition and Abstraction** — splitting problems; relevant information; abstraction; subproblem design.
7. **Debugging and Error Detection** — error types; logical errors; trace tables and dry runs; complex debugging.
8. **Combinatorial Reasoning** — counting; arrangements; selections; systematic search and constraints.
9. **Spatial and Visual Reasoning** — directions; grids and mazes; rotation and symmetry; figure transformations.
10. **Strategy and Optimization** — planning; shortest paths; resource allocation; greedy strategies.
11. **Data Structures and Computational Models** — information organization; arrays/lists/tables; searching and sorting; graphs and networks.
12. **Olympiad Problem Solving** — multi-concept reasoning; advanced puzzles; algorithm design; final Olympiad challenge.

The detailed chapter sequence and learning outcomes will be refined before content production. This roadmap is a draft, not a claim that all 48 chapters are implemented.

## Standard chapter package

Each chapter is planned to include:

1. Concept notes written for the learner's level.
2. Visual or step-by-step concept explanations where useful.
3. Worked examples with reasoning, not just final answers.
4. Flashcards for concepts, strategies and common misconceptions.
5. Objective practice questions with answer choices.
6. Interactive games or puzzles.
7. Progressive challenges, including Olympiad-style problems.
8. A chapter assessment and mastery criteria.

## Beginner level — first development milestone

Development will proceed one chapter at a time. The initial Beginner sequence is:

1. Understanding Logic and Logical Statements
2. True, False and Conditional Statements
3. Logical Operators: AND, OR, NOT
4. Logical Puzzles and Deductive Reasoning
5. Number Patterns and Sequences
6. Shape, Symbol and Visual Patterns
7. Missing Numbers and Pattern Completion
8. Complex Patterns and Rule Discovery

This is the first proposed sequence. Each chapter's scope, examples, flashcards, games and question bank will be reviewed before moving to the next chapter.

## Assessment philosophy

- Practice should provide immediate, educational feedback.
- Questions should test reasoning rather than sentence similarity or subjective interpretation.
- Answer keys and explanations must be deterministic and verifiable.
- Difficulty should increase through reasoning depth, number of steps and constraints.
- Olympiad challenges should reward a valid explanation or trace of the reasoning, not guessing alone.

## Technology and integration principles

- The initial course is language-independent; Python integration is deferred until the reasoning foundations are established.
- The course is intended to be developed in a separate repository and later integrated with the School Learning Platform.
- Reuse the existing platform's learning-content data model and API contracts wherever possible.
- **Database schema is frozen by default.** Do not modify models, migrations, tables, columns, relationships or existing content structures for this course without first documenting why the change is essential and obtaining explicit approval.
- Prefer course-level content/configuration and existing supported content types over schema changes.
- Do not run destructive migrations or alter existing course data as part of course development.

## Development workflow

1. Finalize the Beginner syllabus and learning outcomes.
2. Inspect and document the existing platform learning-content schema and API contract.
3. Set up the standalone course repository.
4. Implement Beginner Chapter 1 only.
5. Review its notes, examples, flashcards, games, challenges and assessments.
6. Incorporate feedback before beginning Chapter 2.
7. Repeat chapter-by-chapter; do not bulk-generate all chapters without review.

## Status

**Planning / draft.** The syllabus and development principles are documented. Course lessons, question banks, games and application integration are not yet implemented.
