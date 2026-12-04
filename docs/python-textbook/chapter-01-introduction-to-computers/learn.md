# Chapter 1 — Introduction to Computers

> Textbook-aligned study notes for *Python Programming for School Students* by Dr. Mahendra Kumar Verma. Follow the textbook's five-section structure. These notes are a study aid, not a replacement for the book.

## 1.1 Computer Hardware

A computer is a digital device that stores and processes data. A programmable computer can perform different tasks when its instructions or settings are changed.

### Input, processing, storage and output

A computer system receives input, processes information, stores data and produces output. The book uses a pizza-cutter example to introduce these ideas: the pizza and the required number of pieces are inputs; cutting is the processing; the machine holds the pizza while it is being processed; and the cut pieces are the output.

### Outside a laptop

The exterior parts of a laptop include the screen, keyboard, trackpad, camera and ports.

- **Keyboard:** enters data, commands and program instructions.
- **Screen:** displays text, images and video.
- **Trackpad:** controls the pointer.
- **Camera:** captures images or video.
- **Ports:** connect external devices. USB ports can connect devices and transfer data; audio ports support sound input/output; Ethernet supports a wired network connection. Power ports are used for charging.

### Inside a computer

- **CPU (Central Processing Unit):** performs arithmetic and logical operations and executes instructions.
- **Registers:** very small storage locations inside the CPU used during processing.
- **RAM (Random Access Memory):** temporary working memory for programs and data currently in use. RAM is volatile; its contents are lost when power is switched off.
- **Persistent storage:** a hard disk or other storage device keeps programs and data when the computer is turned off.
- **Motherboard:** the main circuit board connecting major components.
- **Buses:** pathways that carry information between components.
- **Battery:** supplies power to a laptop.

Programs and data needed for current work are loaded from persistent storage into RAM.

### Types of computers

The chapter introduces desktops, workstations, supercomputers, mobiles and tablets, gaming devices and embedded computers.

- **Desktop:** commonly used at home and in offices.
- **Workstation:** designed for demanding work, often with more powerful processing and larger memory.
- **Supercomputer:** combines many powerful processors and large memory for very complex calculations.
- **Mobile phone/tablet:** compact, power-efficient computers.
- **Gaming system:** uses processing and graphics hardware for games.
- **Embedded computer:** built into another device, such as a car or home appliance, to monitor or control particular functions.

## 1.2 Computer Software and Python

**Software** means the programs and data used by a computer. Unlike hardware, software can be changed.

### Operating system

The **operating system (OS)** manages computer hardware and provides the environment in which applications run. When a computer starts, the operating system is loaded into RAM.

Application software includes web browsers, email programs, word processors, image editors and mobile applications.

### Python

Python is a programming language and software environment. The book introduces its use in numerical and scientific computing, data analysis, machine learning, image processing, internet programming and controlling experimental devices.

A computer program is an organised list of instructions. The book mentions languages such as C, C++, Java, Fortran and Python. Python is presented as relatively simple for beginners, readable and useful for interactive programming. A trade-off discussed in the book is that Python may be slower than C or C++ for some tasks.

At an interactive Python prompt, a statement can be entered and its result seen immediately. For example:

```python
2 + 3
```

The result is `5`.

### Python modules and libraries

The chapter introduces reusable Python tools:

| Library/module | Use introduced in the book |
|---|---|
| NumPy | Numerical operations and arrays |
| Math | Mathematical functions |
| Matplotlib | Plotting |
| Pandas | Data analysis |
| Turtle | Drawing geometric objects |

Modules provide reusable functions and tools, so programmers do not need to implement every facility themselves.

## 1.3 Python in Your Machine

The chapter introduces installing Python 3 and using Anaconda as a distribution that bundles Python with commonly used packages and tools, including Spyder.

Installation screens and version-specific steps can change. Use the current official installation instructions for your operating system.

### Running Python

- **Terminal:** start the Python interpreter with a command such as `python` or `python3`, depending on the system.
- **Interactive interpreter/IPython:** enter statements and see results.
- **Spyder:** a graphical development environment with an editor, help pane and IPython console.
- **Python source file:** save a longer program in a file with the `.py` extension and run it.

Python uses indentation to group statements into blocks. The chapter illustrates consistent indentation, commonly four spaces per level.

Example:

```python
# A short Python program
print("Hello from Python")
```

## 1.4 Python Notebooks

A Python notebook is an interactive document in which code is written and run in separate cells. The chapter introduces **Google Colab** and **Jupyter**. They can be used through a web browser, reducing the need to install a complete local Python environment for introductory work.

Basic workflow:

1. Open a notebook.
2. Add or select a code cell.
3. Enter Python statements.
4. Run the cell using its run control or keyboard shortcut.
5. Read the output and save the notebook.

Notebook files commonly use the `.ipynb` extension.

The chapter also mentions **Prutor**, an online programming tutor that presents exercises and checks submitted programs against test cases, providing feedback about correctness.

## 1.5 Applications of Computers

The chapter describes computer use in many areas:

- **Home:** communication, information, games and smart appliances.
- **Entertainment:** digital movies, music and photography.
- **Education:** creating learning material and delivering online lessons.
- **Business:** banking, ATMs, electronic payments, ticketing, shopping and stock-market operations.
- **Automobiles:** monitoring, control and navigation such as GPS.
- **Industry:** automation and robots for production and hazardous tasks.
- **Science and technology:** weather forecasting, research, product and structure design, and operating spacecraft and satellites.

## Chapter recap

- A computer stores and processes data.
- Input, processing, storage and output describe broad stages of computer operation.
- Hardware is physical; software consists of programs and data.
- CPU processes instructions; RAM is temporary working memory; persistent storage retains data without power.
- An operating system manages hardware and provides a platform for applications.
- Python supports interactive programming and has libraries such as NumPy, Matplotlib, Pandas and Turtle.
- Python can be used through a terminal, IPython, Spyder or notebook environments such as Colab and Jupyter.
- Computers are used throughout everyday life, business, industry and science.
