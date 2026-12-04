# Chapter 2 — Problem Solving Using Computers

> Textbook-aligned notes for Chapter Two, Section 2.1, “Examples of Computational Problems”.

## What is an algorithm?

A computer can perform clearly stated logical steps. To solve a problem on a computer, we must provide the steps. A step-by-step procedure for solving a problem is called an **algorithm**. The chapter distinguishes tasks that can be expressed as definite steps from tasks requiring human reasoning, judgement or subjective explanations.

## Example 1 — Find the tallest student in a class

Start by comparing the first two students and keep the taller one. Compare this current tallest student with the third, then the fourth, and continue to the end. The student remaining after the final comparison is the tallest. The chapter notes that humans may compare groups in parallel, while the illustrated procedure compares students sequentially.

## Example 2 — Find the largest number in a sequence

For `[5, 9, 1, 11]`, start with 5 as the current largest. Compare 9 and keep 9; compare 1 and keep 9; compare 11 and keep 11. The largest number is 11. The key idea is to retain the best candidate seen so far and update it when a larger value appears.

## Example 3 — Locate a student on a list

To find a student named X, compare X with the first name. If they match, return index 0 and stop. Otherwise check the next name, returning index 1 if it matches, and continue. The chapter uses indices beginning at **0**. If no name matches, report that the student is not on the list. Checking entries one by one is called **linear search**.

## Example 4 — Mind-reading 1: Guess a fruit

A teacher thinks of a fruit and answers only yes/no questions. Ask whether it is banana; if not, ask about another fruit such as orange or grape, continuing until the answer is found. This is similar to checking possible names in Example 3.

## Example 5 — Mind-reading 2: Guess a number from 1 to 8

A teacher thinks of a number between 1 and 8 and answers only yes/no questions.

**Linear search:** ask whether it is 1, then 2, then 3, and so on. In the worst case, this takes 7 questions.

**Binary search:** divide the remaining possibilities into halves. If the number is 6:
1. Is it less than or equal to 4? No.
2. Is it less than or equal to 6? Yes.
3. Is it 5? No. Therefore it is 6.

For other values, follow the same process: first choose the lower or upper half, then halve that range again. This is **binary search**. It requires an ordered range/list so that one half can safely be eliminated. The chapter compares this with finding a word in a dictionary.

## Example 6 — Test whether a number n is prime

A prime number has no positive divisors other than 1 and itself. If n is composite, at least one factor is less than or equal to √n. Therefore, test divisibility by integers 2, 3, and so on up to √n. If any divides n exactly, n is not prime; if none does, n is prime. For example, 21 is not prime because 3 divides it and 3 is less than √21. It is unnecessary to test all the way to n/2.

## Why algorithms matter

The examples have definite steps a computer can execute. They introduce sequential comparison, finding a maximum, searching, linear search, binary search and divisibility testing. Computers are especially useful when the same procedure must be applied to large data sets or large numbers.

## Recap

Understand the problem and define the steps before writing code. An algorithm is the step-by-step solution. This chapter demonstrates finding a maximum, searching a list, asking yes/no questions strategically and testing primality efficiently.
