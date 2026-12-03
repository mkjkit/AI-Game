# Chapter 6 — Practice: Strings, Lists, and Arrays in Python

Based on Chapter Six, Sections 6.1–6.3 of *Python Programming for School Students*.

## Student interaction

Keep answers hidden initially. Each question must have its own **Show Answer** button; reveal only that question's answer and explanation when clicked.

## Coverage

Characters and strings; concatenation and replication; input and type conversion; lists, indexing, list methods and slicing; range(); tuples; dictionaries; NumPy arrays; element-wise operations; linspace(), arange(), and 2D indexing.

## Questions

### 1. Strings (easy)

What quotes can enclose a Python character?

<details>
<summary>Show Answer</summary>

**Answer:** Single quotes or double quotes.

**Explanation:** Both quote styles are interchangeable in the chapter examples.
</details>

### 2. Strings (easy)

What is a string?

<details>
<summary>Show Answer</summary>

**Answer:** A sequence of characters.

**Explanation:** A blank space is also a character.
</details>

### 3. Concatenation (easy)

What is 'SS' + 'T'?

<details>
<summary>Show Answer</summary>

**Answer:** 'SST'

**Explanation:** The + operator joins strings.
</details>

### 4. Replication (easy)

What is 5 * 'S'?

<details>
<summary>Show Answer</summary>

**Answer:** 'SSSSS'

**Explanation:** Multiplying a string by an integer repeats it.
</details>

### 5. Type errors (medium)

Why is 3 + '9' invalid?

<details>
<summary>Show Answer</summary>

**Answer:** An integer cannot be added directly to a string.

**Explanation:** The two values have different data types.
</details>

### 6. input() (easy)

If a user types 10, what does input() return?

<details>
<summary>Show Answer</summary>

**Answer:** The string '10'.

**Explanation:** input() returns a string.
</details>

### 7. Type conversion (easy)

What does int('10') return?

<details>
<summary>Show Answer</summary>

**Answer:** The integer 10.

**Explanation:** int() converts a numeric string to an integer.
</details>

### 8. Type conversion (easy)

What does float('9.7') return?

<details>
<summary>Show Answer</summary>

**Answer:** 9.7 as a float.

**Explanation:** float() converts a numeric string to a real number.
</details>

### 9. Type conversion (easy)

What does str(345) return?

<details>
<summary>Show Answer</summary>

**Answer:** '345'

**Explanation:** str() converts a number to a string.
</details>

### 10. Lists (easy)

What is a Python list?

<details>
<summary>Show Answer</summary>

**Answer:** A collection of objects that can contain different data types.

**Explanation:** The book's example contains integers and a string.
</details>

### 11. List indexing (easy)

For y=[10,20,'hi'], what are y[0], y[1], y[2]?

<details>
<summary>Show Answer</summary>

**Answer:** 10, 20, 'hi'

**Explanation:** List indexing starts at zero.
</details>

### 12. Negative indexing (easy)

For y=[10,20,'hi'], what is y[-1]?

<details>
<summary>Show Answer</summary>

**Answer:** 'hi'

**Explanation:** Index -1 accesses the last element.
</details>

### 13. List methods (medium)

Starting with a=[1,3,5], what is a after a.append(9)?

<details>
<summary>Show Answer</summary>

**Answer:** [1,3,5,9]

**Explanation:** append() adds an element at the end.
</details>

### 14. List methods (medium)

Starting with a=[1,3,5,9], what does a.pop() return and what remains?

<details>
<summary>Show Answer</summary>

**Answer:** It returns 9; a becomes [1,3,5].

**Explanation:** pop() without an index removes and returns the last item.
</details>

### 15. List methods (medium)

Starting with a=[1,3,5], what is a after a.insert(1,2)?

<details>
<summary>Show Answer</summary>

**Answer:** [1,2,3,5]

**Explanation:** insert(index,value) inserts at the specified index.
</details>

### 16. List methods (medium)

How do remove(x) and pop(i) differ?

<details>
<summary>Show Answer</summary>

**Answer:** remove(x) removes the first occurrence of value x; pop(i) removes and returns the element at index i.

**Explanation:** These methods act on a value and an index respectively.
</details>

### 17. Strings and lists (medium)

Can s[0]='A' change the first character of a string?

<details>
<summary>Show Answer</summary>

**Answer:** No. Strings do not support item assignment.

**Explanation:** The chapter demonstrates converting a string to a list before changing an element.
</details>

### 18. Slicing (easy)

For a=[100,15,9,5,4,3,1], what is a[1:5]?

<details>
<summary>Show Answer</summary>

**Answer:** [15,9,5,4]

**Explanation:** The start is included and the end is excluded.
</details>

### 19. Slicing (medium)

For x=[100,15,9,5,4,3,1], what is x[::-1]?

<details>
<summary>Show Answer</summary>

**Answer:** [1,3,4,5,9,15,100]

**Explanation:** A step of -1 reverses the sequence.
</details>

### 20. range() (easy)

What sequence does range(1,10,2) represent?

<details>
<summary>Show Answer</summary>

**Answer:** 1, 3, 5, 7, 9

**Explanation:** The stop value 10 is excluded.
</details>

### 21. Tuples (easy)

How does a tuple differ from a list?

<details>
<summary>Show Answer</summary>

**Answer:** Tuple elements cannot be changed and are enclosed in parentheses.

**Explanation:** Lists use square brackets and are changeable.
</details>

### 22. Dictionaries (easy)

What does a key-value pair represent in a dictionary?

<details>
<summary>Show Answer</summary>

**Answer:** A key is associated with a value, written key:value.

**Explanation:** Dictionary values are accessed using their keys.
</details>

### 23. Dictionaries (easy)

For d={'Rahul':101,'Arjun':102}, what is d['Rahul']?

<details>
<summary>Show Answer</summary>

**Answer:** 101

**Explanation:** The key 'Rahul' maps to 101.
</details>

### 24. Dictionaries (medium)

Given d={'a':1}, what does d['b']=2 do?

<details>
<summary>Show Answer</summary>

**Answer:** It adds the key-value pair 'b':2.

**Explanation:** Assigning a value to a new key adds an entry.
</details>

### 25. NumPy arrays (easy)

What is one difference between a list and a NumPy array?

<details>
<summary>Show Answer</summary>

**Answer:** A NumPy array has elements of the same data type; a list can contain different data types.

**Explanation:** The chapter also notes that array elements are stored in consecutive memory locations.
</details>

### 26. NumPy arrays (medium)

For y=array([5,9]), what does y*2 produce?

<details>
<summary>Show Answer</summary>

**Answer:** array([10,18])

**Explanation:** NumPy applies multiplication element by element.
</details>

### 27. NumPy arrays (medium)

For y=array([5,9]), what does y+3 produce?

<details>
<summary>Show Answer</summary>

**Answer:** array([8,12])

**Explanation:** Adding a scalar adds it to every array element.
</details>

### 28. linspace and arange (medium)

How do linspace(start,stop,n) and arange(start,stop,step) differ?

<details>
<summary>Show Answer</summary>

**Answer:** linspace returns n uniformly spaced real numbers from start to stop; arange generates values by step and excludes stop.

**Explanation:** One specifies the number of points; the other specifies the step.
</details>

### 29. 2D arrays (medium)

For x=array([[4,5,6],[7,8,9]]), what is x[1,2]?

<details>
<summary>Show Answer</summary>

**Answer:** 9

**Explanation:** The first index selects the row and the second selects the column; both start at zero.
</details>
