# Database Basics — Chapters 2–28 Publishing Plan

Branch: feature/database-basics-course
Status: Chapter 1 remains published; Chapters 2–28 are draft-first.

## Publishing waves
- Wave A — SQL foundations: Chapters 2–9
- Wave B — Query mastery: Chapters 10–13
- Wave C — Database programming: Chapters 14–18
- Wave D — Design, performance and operations: Chapters 19–23
- Wave E — Application development capstone: Chapters 24–28

## Chapter sequence
2. PostgreSQL Environment Setup — install/verify PostgreSQL, pgAdmin, psql, create smart_school.
3. Understanding Tables and Data Types — rows, columns, integer, numeric, text, date, Boolean.
4. Creating and Managing Tables — CREATE TABLE, ALTER TABLE, DROP TABLE, inspect schemas.
5. Constraints and Relationships — primary/foreign keys, unique/check, one-to-many, many-to-many.
6. Basic SQL Queries — SELECT, aliases, DISTINCT, ORDER BY, LIMIT.
7. Operators and Conditions — WHERE, comparison/logical operators, IN, BETWEEN, LIKE, NULL.
8. SQL Functions — string, numeric, date/time functions and casting.
9. Aggregate Functions and Grouping — COUNT, SUM, AVG, MIN, MAX, GROUP BY, HAVING.
10. Understanding All Types of JOINs — INNER, LEFT, RIGHT, FULL, CROSS, self joins.
11. Subqueries and Nested Queries — scalar, IN, EXISTS, correlated subqueries.
12. Advanced SQL Queries — CTEs, CASE, UNION and set operations.
13. Window Functions — OVER, PARTITION BY, ROW_NUMBER, RANK, running totals.
14. Introduction to PL/pgSQL — blocks, variables, types, procedural structure.
15. Conditions and Loops — IF/ELSIF, CASE, LOOP, WHILE, FOR.
16. Functions and Procedures — parameters, return values, create/call functions and procedures.
17. Cursors and Record Types — records, row types, cursor lifecycle.
18. Triggers and Exception Handling — trigger timing, trigger functions, NEW/OLD, exceptions.
19. Database Normalization — functional dependencies, 1NF, 2NF, 3NF, anomalies.
20. Indexing and Query Optimization — B-tree, composite indexes, EXPLAIN and plans.
21. Views and Materialized Views — create, query, refresh and use cases.
22. Transactions and Concurrency — BEGIN/COMMIT/ROLLBACK, ACID, isolation, locks.
23. Database Security and Administration — roles, least privilege, backup, restore, maintenance.
24. Python Database Connectivity — psycopg, parameterized queries, CRUD, transactions.
25. Django ORM — models, migrations, QuerySets, relationships, CRUD.
26. Django REST Framework Integration — serializers, validation, views, permissions, pagination.
27. Frontend Connection: HTML or React — API calls, forms, validation, loading/error states.
28. Complete School Management Application — integrate students, teachers, classes, attendance, exams and marks.

## Minimum release gate per topic
- Clear learning objective and beginner-friendly explanation.
- PostgreSQL example with expected result and common mistakes.
- At least 3 flashcards and 3 MCQs with explanations.
- Topic quiz and chapter game/activity.
- Smart School project exercise or checkpoint.
- Review SQL on PostgreSQL, verify answer keys, test student UI, then publish.

## Safe seeding policy
Run the new command without flags to create unpublished draft chapters. Review before using --publish. Chapter 1 is not modified.