"""Chapter 2 supplementary implementations.
The textbook chapter focuses on designing algorithms. These short
functions demonstrate the comparison, search and primality ideas.
"""


def tallest_index(heights):
    if not heights:
        raise ValueError("At least one height is required")
    best = 0
    for i in range(1, len(heights)):
        if heights[i] > heights[best]:
            best = i
    return best


def largest_number(numbers):
    if not numbers:
        raise ValueError("At least one number is required")
    largest = numbers[0]
    for value in numbers[1:]:
        if value > largest:
            largest = value
    return largest


def linear_search(items, target):
    for index, item in enumerate(items):
        if item == target:
            return index
    return -1


def binary_search(sorted_items, target):
    """Input must be sorted in ascending order."""
    lower, upper = 0, len(sorted_items) - 1
    while lower <= upper:
        middle = (lower + upper) // 2
        if sorted_items[middle] == target:
            return middle
        if target < sorted_items[middle]:
            upper = middle - 1
        else:
            lower = middle + 1
    return -1


def is_prime(n):
    if n < 2:
        return False
    divisor = 2
    while divisor * divisor <= n:
        if n % divisor == 0:
            return False
        divisor += 1
    return True


if __name__ == "__main__":
    print(tallest_index([151, 160, 154, 167, 162]))
    print(largest_number([31, 8, 25, 42, 17, 39]))
    print(linear_search(["Aman", "Diya", "Kabir", "Mira"], "Mira"))
    print(binary_search([1, 2, 3, 4, 5, 6, 7, 8], 6))
    print(is_prime(29))
