# Database Basics — Chapters 2–48 Publishing Plan

Branch: feature/database-basics-course
Status: Chapter 1 remains published; Chapters 2–48 are managed by the extended seeder; Chapter 1 remains unchanged.

## Publishing waves
- Wave A — SQL foundations: Chapters 2–9
- Wave B — Query mastery: Chapters 10–13
- Wave C — Database programming: Chapters 14–18
- Wave D — Design, performance and operations: Chapters 19–23
- Wave E — Application development capstone: Chapters 24–28
- Wave F — Data operations and advanced PostgreSQL: Chapters 29–36
- Wave G — Security, deployment and application quality: Chapters 37–44
- Wave H — Advanced Django, analytics and production capstone: Chapters 45–48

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


29. Importing and Exporting Data — CSV, psql/pgAdmin import tools, validation.
30. JSON and JSONB in PostgreSQL — JSON/JSONB, extraction, containment and updates.
31. Full-Text Search — tsvector, tsquery, ranking and GIN indexes.
32. Sequences and Identity Columns — sequences, identity columns, inspection and reset.
33. Advanced Data Types — UUID, arrays, enums, range and network types.
34. Partitioning Large Tables — partitioning concepts, range/list partitions and maintenance.
35. PostgreSQL Performance Tuning — EXPLAIN ANALYZE, statistics, VACUUM and query patterns.
36. Backup and Point-in-Time Recovery — logical/physical backup concepts, restore, WAL and recovery.
37. Roles, Schemas and Row-Level Security — schemas, grants, role inheritance and RLS.
38. Database Migrations and Version Control — versioned schema changes, safe rollout and rollback.
39. Database Testing and Data Integrity — constraints, transactional tests and edge cases.
40. PostgreSQL Extensions — discover, enable and use extensions.
41. Connection Pooling and Database Connections — connection lifecycle, pools, limits and timeouts.
42. Monitoring and Database Maintenance — activity, locks, database size, VACUUM and ANALYZE.
43. Replication and High Availability Basics — streaming replication, read replicas, failover and lag.
44. Application Security and SQL Injection Prevention — parameterized SQL, least privilege and secrets.
45. Django ORM: Advanced Queries — related-object loading, annotations, transactions and bulk operations.
46. Building Reports and Analytics — reporting queries, views and dashboard datasets.
47. Deploying a PostgreSQL Application — environment settings, migrations and operational readiness.
48. Capstone: Production-Ready School Database — schema, integrated workflows, testing, security and reporting.

## Minimum release gate per topic
- Clear learning objective and beginner-friendly explanation.
- PostgreSQL example with expected result and common mistakes.
- At least 3 flashcards and 3 MCQs with explanations.
- Topic quiz and chapter game/activity.
- Smart School project exercise or checkpoint.
- Review SQL on PostgreSQL, verify answer keys, test student UI, then publish.

## Safe seeding policy
Run the seeder without flags to create or refresh drafts. Use --chapter N --publish to publish one chapter, or --chapter 3 through --chapter 48 in controlled batches. Chapter 1 is not modified. The seeder explicitly enforces publication on chapters, topics, materials, flashcards, questions, quizzes and games.