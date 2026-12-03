# Chapter 3 — Integers in Computers

Based on Sections 3.1 “Integers” and 3.2 “Integers in Python” of *Python Programming for School Students*.

## 3.1 Integers

A digit's value depends on its position. The base determines the place values.

### Decimal (base 10)
Decimal uses digits 0–9. For example:
```text
(953)₁₀ = 9 × 10² + 5 × 10¹ + 3 × 10⁰ = 953
```
An n-digit decimal number ranges from 0 to 10ⁿ−1.

### Binary (base 2)
Binary uses bits 0 and 1. Each position has a weight that is a power of 2.
```text
(101)₂ = 1 × 2² + 0 × 2¹ + 1 × 2⁰ = (5)₁₀
(1101)₂ = (13)₁₀
```
A byte contains 8 bits. Without a sign bit, 8 bits represent 0 through 255.

To convert decimal 19 to binary, express it as powers of 2:
```text
19 = 16 + 2 + 1 = 2⁴ + 2¹ + 2⁰ = (10011)₂
```
Alternatively, repeatedly divide by 2, record remainders, and read them from bottom to top.

### Octal and hexadecimal
Binary representations can be long, so octal and hexadecimal are more compact.
- Octal is base 8 and uses digits 0–7.
- Hexadecimal is base 16 and uses 0–9 and A–F, where A=10 through F=15.

For example, (251)₁₀ = (373)₈ = (FB)₁₆. Each hexadecimal digit maps to four binary bits: FB₁₆ = 1111 1011₂.

## 3.2 Integers in Python

### Integer representation
A byte has 8 bits. The book notes that computers commonly use 4 or 8 bytes for integers, while Python integers can grow beyond a fixed 4-byte or 8-byte size when needed.

For a 4-byte signed integer, the range is −2³¹ to 2³¹−1 (−2147483648 to 2147483647).

### Integer operators
| Operation | Operator | Example/result |
|---|---|---|
| Addition | `+` | `45+95` → 140 |
| Subtraction | `-` | `45-95` → -50 |
| Multiplication | `*` | `45*95` → 4275 |
| Integer division | `//` | `95//45` → 2 |
| Remainder (modulus) | `%` | `50%3` → 2 |
| Power | `**` | `2**3` → 8 |

The chapter distinguishes `//` from real division `/`; for example, `95/45` gives a decimal result.

### Operator precedence
1. `**` (highest)
2. `*`, `//`, `%`
3. `+`, `-` (lowest)

Operators of equal precedence are evaluated from left to right. Parentheses override the normal order.
```python
2 + 3 // 2       # 3
(2 + 3) // 2     # 2
16 // 4 // 2     # 2
16 // (4 // 2)   # 8
```

### Python base-conversion functions
```python
x = 100
bin(x)   # '0b1100100'
oct(x)   # '0o144'
hex(x)   # '0x64'

int('1110', 2)   # 14
int('1110', 10)  # 1110
int('111F', 16)  # 4383
int('1110', 3)   # 39
```
The prefixes `0b`, `0o`, and `0x` identify binary, octal and hexadecimal. Text after `#` is a comment.

### Memory sizes
The chapter describes memory sizes as powers of 2:
- 1 KB = 2¹⁰ bytes
- 1 MB = 2²⁰ bytes
- 1 GB = 2³⁰ bytes
- 1 TB = 2⁴⁰ bytes
- 1 PB = 2⁵⁰ bytes
- 1 EB = 2⁶⁰ bytes

Since 2¹⁰ = 1024 ≈ 10³, 1 KB is approximately 1000 bytes for a rough estimate. RAM is volatile; its contents disappear when power is switched off. A hard disk is used for permanent storage.

## Recap
- Decimal, binary, octal and hexadecimal use bases 10, 2, 8 and 16.
- A byte contains 8 bits.
- Python integer operators include `+`, `-`, `*`, `//`, `%` and `**`.
- Use `bin()`, `oct()`, `hex()` and `int(text, base)` for number-base conversions.
- Parentheses can override operator precedence.
