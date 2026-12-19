require('dotenv').config();
const mongoose   = require('mongoose');
const connectDB  = require('../config/db');
const Assessment = require('../models/assessment');

const questions = [

  { topic: 'for loop', language: 'javascript', question: 'What is the correct syntax for a for loop in JavaScript?', options: ['for(let i=0;i<5;i++){}', 'for i in range(5):', 'for(int i=0;i<5;i++){}', 'loop(5){}'], correctIndex: 0 },
  { topic: 'for loop', language: 'javascript', question: 'How many times does "for(let i=0;i<5;i++)" run in JS?', options: ['4', '5', '6', 'Infinite'], correctIndex: 1 },
  { topic: 'for loop', language: 'python', question: 'What is the correct syntax for a for loop in Python?', options: ['for(i=0;i<5;i++)', 'for i in range(5):', 'loop 5 as i:', 'for i=0 to 5:'], correctIndex: 1 },
  { topic: 'for loop', language: 'python', question: 'What numbers does range(5) generate in Python?', options: ['1 to 5', '0 to 4', '0 to 5', '5 to 1'], correctIndex: 1 },
  { topic: 'for loop', language: 'java', question: 'What is the correct syntax for a for loop in Java?', options: ['for(int i=0;i<5;i++){}', 'for i in range(5):', 'for(let i=0;i<5;i++){}', 'loop(i,5){}'], correctIndex: 0 },
  { topic: 'for loop', language: 'java', question: 'What data type must the loop variable be in "for(int i=0; ...)" in Java?', options: ['var', 'int', 'let', 'def'], correctIndex: 1 },
  { topic: 'for loop', language: 'cpp', question: 'What is the correct syntax for a for loop in C++?', options: ['for(int i=0;i<5;i++){}', 'for i in range(5):', 'for(let i=0;i<5;i++){}', 'loop(5){}'], correctIndex: 0 },
  { topic: 'for loop', language: 'cpp', question: 'Which library must be included to use cout in a C++ for-loop example?', options: ['<iostream>', '<vector>', '<string>', '<cmath>'], correctIndex: 0 },


  { topic: 'while loop', language: 'javascript', question: 'Which is the correct while loop syntax in JavaScript?', options: ['while(condition){}', 'while condition:', 'loop(condition){}', 'until(condition){}'], correctIndex: 0 },
  { topic: 'while loop', language: 'javascript', question: "In JS, what happens if a while loop's condition is never false?", options: ['It runs once', 'It causes an infinite loop', 'It throws an error immediately', 'It skips execution'], correctIndex: 1 },
  { topic: 'while loop', language: 'python', question: 'Which is the correct while loop syntax in Python?', options: ['while(condition){}', 'while condition:', 'loop condition:', 'until condition:'], correctIndex: 1 },
  { topic: 'while loop', language: 'python', question: 'How do you exit a Python while loop early?', options: ['stop', 'exit', 'break', 'end'], correctIndex: 2 },
  { topic: 'while loop', language: 'java', question: 'Which is the correct while loop syntax in Java?', options: ['while(condition){}', 'while condition:', 'loop(condition){}', 'until(condition){}'], correctIndex: 0 },
  { topic: 'while loop', language: 'java', question: 'Which keyword exits a Java while loop early?', options: ['stop', 'exit', 'break', 'return only'], correctIndex: 2 },
  { topic: 'while loop', language: 'cpp', question: 'Which is the correct while loop syntax in C++?', options: ['while(condition){}', 'while condition:', 'loop(condition){}', 'until(condition){}'], correctIndex: 0 },
  { topic: 'while loop', language: 'cpp', question: 'Which keyword exits a C++ while loop early?', options: ['stop', 'exit', 'break', 'end'], correctIndex: 2 },


  { topic: 'create function', language: 'javascript', question: 'How do you define a function in JavaScript?', options: ['function myFunc(){}', 'def myFunc():', 'void myFunc(){}', 'func myFunc(){}'], correctIndex: 0 },
  { topic: 'create function', language: 'javascript', question: 'Which syntax defines an arrow function in JS?', options: ['(x) => x + 1', 'def x: x + 1', 'lambda x: x + 1', 'func(x) -> x+1'], correctIndex: 0 },
  { topic: 'create function', language: 'python', question: 'How do you define a function in Python?', options: ['function myFunc():', 'def my_func():', 'func my_func(){}', 'define my_func()'], correctIndex: 1 },
  { topic: 'create function', language: 'python', question: 'Which keyword returns a value from a Python function?', options: ['return', 'yield only', 'give', 'output'], correctIndex: 0 },
  { topic: 'create function', language: 'java', question: 'How do you define a method in Java?', options: ['public void myMethod(){}', 'def myMethod():', 'function myMethod(){}', 'void myMethod'], correctIndex: 0 },
  { topic: 'create function', language: 'java', question: 'Every method in Java must belong to a:', options: ['Loop', 'Class', 'Variable', 'Package only'], correctIndex: 1 },
  { topic: 'create function', language: 'cpp', question: 'How do you define a function in C++?', options: ['returnType functionName(params){}', 'def functionName(params):', 'function functionName(){}', 'func functionName(){}'], correctIndex: 0 },
  { topic: 'create function', language: 'cpp', question: 'What must every C++ function declare before its name?', options: ['Its return type', 'A comment', 'A namespace', 'Nothing'], correctIndex: 0 },

 
  { topic: 'create variable', language: 'javascript', question: 'Which keywords can declare a variable in modern JavaScript?', options: ['let, const, var', 'dim, let', 'def, var', 'int, let'], correctIndex: 0 },
  { topic: 'create variable', language: 'javascript', question: 'What is the key difference between let and const in JS?', options: ['No difference', 'const cannot be reassigned after declaration', 'let is faster', 'const only stores numbers'], correctIndex: 1 },
  { topic: 'create variable', language: 'python', question: 'How do you declare a variable in Python?', options: ['var x = 5', 'let x = 5', 'x = 5', 'int x = 5;'], correctIndex: 2 },
  { topic: 'create variable', language: 'python', question: "Does Python require you to declare a variable's type?", options: ['Yes, always', 'No, types are inferred automatically', 'Only for numbers', 'Only for strings'], correctIndex: 1 },
  { topic: 'create variable', language: 'java', question: 'Which is a valid variable declaration in Java?', options: ['int x = 5;', 'x = 5', 'let x = 5;', 'var x := 5'], correctIndex: 0 },
  { topic: 'create variable', language: 'java', question: 'What must you specify when declaring a variable in Java?', options: ['Nothing', 'Its data type', 'Its scope keyword only', 'A default value'], correctIndex: 1 },
  { topic: 'create variable', language: 'cpp', question: 'Which is a valid variable declaration in C++?', options: ['int x = 5;', 'x = 5', 'let x = 5;', 'var x := 5'], correctIndex: 0 },
  { topic: 'create variable', language: 'cpp', question: 'What must you specify when declaring a variable in C++?', options: ['Nothing', 'Its data type', 'Only its name', 'A pointer'], correctIndex: 1 },

  
  { topic: 'if condition', language: 'javascript', question: 'What is the correct if statement syntax in JavaScript?', options: ['if(condition){}', 'if condition:', 'if condition then', 'when(condition){}'], correctIndex: 0 },
  { topic: 'if condition', language: 'javascript', question: 'Which operator checks both value AND type equality in JS?', options: ['==', '===', '=', '!='], correctIndex: 1 },
  { topic: 'if condition', language: 'python', question: 'What is the correct if statement syntax in Python?', options: ['if(condition){}', 'if condition:', 'if condition then', 'when condition:'], correctIndex: 1 },
  { topic: 'if condition', language: 'python', question: 'What keyword does Python use for "else if"?', options: ['elseif', 'elif', 'else if', 'elsif'], correctIndex: 1 },
  { topic: 'if condition', language: 'java', question: 'What is the correct if statement syntax in Java?', options: ['if(condition){}', 'if condition:', 'if condition then', 'when(condition){}'], correctIndex: 0 },
  { topic: 'if condition', language: 'java', question: 'Which operator checks equality of primitive values in Java?', options: ['=', '==', '===', '<>'], correctIndex: 1 },
  { topic: 'if condition', language: 'cpp', question: 'What is the correct if statement syntax in C++?', options: ['if(condition){}', 'if condition:', 'if condition then', 'when(condition){}'], correctIndex: 0 },
  { topic: 'if condition', language: 'cpp', question: 'Which operator checks equality of primitive values in C++?', options: ['=', '==', '===', '<>'], correctIndex: 1 },

  { topic: 'create array', language: 'javascript', question: 'How do you create an empty array in JavaScript?', options: ['let arr = [];', 'let arr = ();', 'array arr = [];', 'let arr = {}'], correctIndex: 0 },
  { topic: 'create array', language: 'javascript', question: 'Which method adds an item to the end of a JS array?', options: ['pop()', 'push()', 'add()', 'insert()'], correctIndex: 1 },
  { topic: 'create array', language: 'python', question: 'How do you create an empty list in Python?', options: ['arr = []', 'arr = ()', 'list arr = [];', 'arr = {}'], correctIndex: 0 },
  { topic: 'create array', language: 'python', question: 'Which method adds an item to a Python list?', options: ['add()', 'push()', 'append()', 'insert_end()'], correctIndex: 2 },
  { topic: 'create array', language: 'java', question: 'How do you declare an array of 5 integers in Java?', options: ['int[] arr = new int[5];', 'array arr = new int(5);', 'int arr[] = 5;', 'let arr = new int[5];'], correctIndex: 0 },
  { topic: 'create array', language: 'java', question: 'How do you get the length of an array in Java?', options: ['arr.length()', 'arr.length', 'len(arr)', 'arr.size()'], correctIndex: 1 },
  { topic: 'create array', language: 'cpp', question: 'How do you declare an array of 5 integers in C++?', options: ['int arr[5];', 'array arr = new int(5);', 'int[] arr = 5;', 'let arr = int[5];'], correctIndex: 0 },
  { topic: 'create array', language: 'cpp', question: 'Which container from the STL grows dynamically, unlike a plain C++ array?', options: ['vector', 'map', 'string', 'set only'], correctIndex: 0 },

  
  { topic: 'create object', language: 'javascript', question: 'How do you create an object literal in JavaScript?', options: ['const obj = {};', 'const obj = [];', 'const obj = ();', 'object obj = {};'], correctIndex: 0 },
  { topic: 'create object', language: 'javascript', question: "How do you access a property named 'name' on an object obj in JS?", options: ['obj->name', 'obj.name', 'obj::name', 'obj(name)'], correctIndex: 1 },
  { topic: 'create object', language: 'python', question: 'How do you create an empty dictionary in Python?', options: ['d = {}', 'd = []', 'd = ()', 'dict d;'], correctIndex: 0 },
  { topic: 'create object', language: 'python', question: "How do you access the value for key 'name' in a Python dict d?", options: ['d.name', 'd->name', "d['name']", 'd::name'], correctIndex: 2 },
  { topic: 'create object', language: 'java', question: 'Which class is commonly used to create key-value pairs in Java?', options: ['ArrayList', 'HashMap', 'String', 'Scanner'], correctIndex: 1 },
  { topic: 'create object', language: 'java', question: 'Which method adds a key-value pair to a Java HashMap?', options: ['add()', 'insert()', 'put()', 'set()'], correctIndex: 2 },
  { topic: 'create object', language: 'cpp', question: 'Which header provides key-value pair storage in C++?', options: ['<vector>', '<map>', '<string>', '<array>'], correctIndex: 1 },
  { topic: 'create object', language: 'cpp', question: "How do you access a value by key 'name' in a C++ map m?", options: ['m.name', 'm->name', "m['name']", 'm::name'], correctIndex: 2 },

  { topic: 'create class', language: 'javascript', question: 'How do you define a class in JavaScript?', options: ['class MyClass {}', 'def MyClass:', 'struct MyClass {}', 'new class MyClass'], correctIndex: 0 },
  { topic: 'create class', language: 'javascript', question: 'Which method runs automatically when a new object is created in a JS class?', options: ['init()', 'constructor()', 'new()', 'create()'], correctIndex: 1 },
  { topic: 'create class', language: 'python', question: 'How do you define a class in Python?', options: ['class MyClass:', 'def MyClass():', 'struct MyClass:', 'new MyClass'], correctIndex: 0 },
  { topic: 'create class', language: 'python', question: 'Which method initializes a new instance of a Python class?', options: ['__start__', '__init__', 'constructor()', 'new()'], correctIndex: 1 },
  { topic: 'create class', language: 'java', question: 'How do you define a class in Java?', options: ['public class MyClass {}', 'def MyClass():', 'class MyClass():', 'struct MyClass {}'], correctIndex: 0 },
  { topic: 'create class', language: 'java', question: 'What must a Java constructor be named?', options: ['init', 'constructor', 'The same name as the class', 'new'], correctIndex: 2 },
  { topic: 'create class', language: 'cpp', question: 'How do you define a class in C++?', options: ['class MyClass {};', 'def MyClass():', 'struct class MyClass()', 'new MyClass'], correctIndex: 0 },
  { topic: 'create class', language: 'cpp', question: "What is the term for a C++ class inheriting from another class's functionality?", options: ['Inheritance', 'Looping', 'Casting', 'Overloading only'], correctIndex: 0 },


  { topic: 'add numbers', language: 'javascript', question: 'Which operator adds two numbers in JavaScript?', options: ['+', '&', 'plus', 'add'], correctIndex: 0 },
  { topic: 'add numbers', language: 'javascript', question: "What does '5' + 3 evaluate to in JavaScript?", options: ['8', "'53'", 'Error', 'NaN'], correctIndex: 1 },
  { topic: 'add numbers', language: 'python', question: 'Which operator adds two numbers in Python?', options: ['+', '&', 'plus', 'add'], correctIndex: 0 },
  { topic: 'add numbers', language: 'python', question: "What does '5' + 3 do in Python?", options: ['Returns 8', "Returns '53'", 'Raises a TypeError', 'Returns NaN'], correctIndex: 2 },
  { topic: 'add numbers', language: 'java', question: 'Which operator adds two numbers in Java?', options: ['+', '&', 'plus', 'add'], correctIndex: 0 },
  { topic: 'add numbers', language: 'java', question: 'What is the result of 5 + 3 in Java when both are int?', options: ['8', "'53'", 'Error', '8.0'], correctIndex: 0 },
  { topic: 'add numbers', language: 'cpp', question: 'Which operator adds two numbers in C++?', options: ['+', '&', 'plus', 'add'], correctIndex: 0 },
  { topic: 'add numbers', language: 'cpp', question: 'Which header would you include for advanced math beyond basic +?', options: ['<cmath>', '<vector>', '<map>', '<string>'], correctIndex: 0 },

  
  { topic: 'sort array', language: 'javascript', question: 'Which method sorts an array in JavaScript?', options: ['.sort()', '.order()', '.arrange()', '.rank()'], correctIndex: 0 },
  { topic: 'sort array', language: 'javascript', question: 'By default, how does Array.sort() sort numbers in JS without a comparator?', options: ['Numerically ascending', 'Alphabetically as strings', 'Randomly', 'Descending'], correctIndex: 1 },
  { topic: 'sort array', language: 'python', question: 'Which method sorts a list in place in Python?', options: ['.sort()', '.order()', '.arrange()', '.rank()'], correctIndex: 0 },
  { topic: 'sort array', language: 'python', question: 'Which function returns a new sorted list without changing the original in Python?', options: ['sort()', 'sorted()', 'order()', 'list.rank()'], correctIndex: 1 },
  { topic: 'sort array', language: 'java', question: 'Which class provides a sort() method for arrays in Java?', options: ['Arrays', 'Collections', 'Math', 'String'], correctIndex: 0 },
  { topic: 'sort array', language: 'java', question: 'Which class provides a sort() method for Lists in Java?', options: ['Arrays', 'Collections', 'Math', 'String'], correctIndex: 1 },
  { topic: 'sort array', language: 'cpp', question: 'Which header provides the sort() function in C++?', options: ['<algorithm>', '<vector>', '<map>', '<string>'], correctIndex: 0 },
  { topic: 'sort array', language: 'cpp', question: 'What do you pass to sort() to sort a vector in descending order in C++?', options: ['less<int>()', 'greater<int>()', 'reverse()', 'desc()'], correctIndex: 1 },

  
  { topic: 'random number', language: 'javascript', question: 'Which function generates a random decimal between 0 and 1 in JavaScript?', options: ['Math.random()', 'Math.rand()', 'random()', 'Number.random()'], correctIndex: 0 },
  { topic: 'random number', language: 'javascript', question: 'How do you get a random integer 1-100 in JS?', options: ['Math.random() * 100', 'Math.floor(Math.random()*100)+1', 'Math.round(100)', 'random(1,100)'], correctIndex: 1 },
  { topic: 'random number', language: 'python', question: 'Which module provides random number functions in Python?', options: ['math', 'random', 'numbers', 'stats'], correctIndex: 1 },
  { topic: 'random number', language: 'python', question: 'Which function returns a random integer between two bounds (inclusive) in Python?', options: ['random.random()', 'random.randint(a,b)', 'random.choice()', 'random.range()'], correctIndex: 1 },
  { topic: 'random number', language: 'java', question: 'Which class generates random numbers in Java?', options: ['Random', 'Math', 'Number', 'Generator'], correctIndex: 0 },
  { topic: 'random number', language: 'java', question: "Which method returns a random int within a bound in Java's Random class?", options: ['nextInt(bound)', 'randomInt()', 'getRandom()', 'random()'], correctIndex: 0 },
  { topic: 'random number', language: 'cpp', question: 'Which function seeds the random number generator in C++?', options: ['srand()', 'seed()', 'random()', 'init()'], correctIndex: 0 },
  { topic: 'random number', language: 'cpp', question: 'Which operator is typically used with rand() to limit the range in C++?', options: ['%', '/', '&', '^'], correctIndex: 0 },

  
  { topic: 'factorial', language: 'javascript', question: 'What is 5! (factorial of 5)?', options: ['25', '120', '100', '60'], correctIndex: 1 },
  { topic: 'factorial', language: 'javascript', question: 'In an iterative JS factorial function, what should the result variable start at?', options: ['0', '1', '-1', 'n'], correctIndex: 1 },
  { topic: 'factorial', language: 'python', question: 'What is 4! (factorial of 4)?', options: ['12', '24', '16', '20'], correctIndex: 1 },
  { topic: 'factorial', language: 'python', question: 'What is the factorial of 0 by definition?', options: ['0', '1', 'Undefined', '-1'], correctIndex: 1 },
  { topic: 'factorial', language: 'java', question: "Why is 'long' often used for factorial results in Java instead of 'int'?", options: ['It is required by syntax', 'Factorials grow very large and can overflow int', 'long is faster', 'No reason'], correctIndex: 1 },
  { topic: 'factorial', language: 'java', question: 'What is 6! (factorial of 6)?', options: ['720', '620', '120', '360'], correctIndex: 0 },
  { topic: 'factorial', language: 'cpp', question: 'What is 3! (factorial of 3)?', options: ['3', '6', '9', '1'], correctIndex: 1 },
  { topic: 'factorial', language: 'cpp', question: 'Which loop type is most commonly used to compute factorial iteratively in C++?', options: ['for loop', 'switch statement', 'try-catch', 'goto only'], correctIndex: 0 },

  { topic: 'fibonacci', language: 'javascript', question: 'What are the first three numbers of the Fibonacci sequence?', options: ['1,1,2', '0,1,1', '1,2,3', '0,0,1'], correctIndex: 1 },
  { topic: 'fibonacci', language: 'javascript', question: 'In the Fibonacci sequence, how is each number calculated?', options: ['Multiplying the two before it', 'Adding the two numbers before it', 'Squaring the previous number', 'Subtracting the previous two'], correctIndex: 1 },
  { topic: 'fibonacci', language: 'python', question: 'What is the 6th Fibonacci number starting from 0,1,1,2,3,5?', options: ['5', '8', '3', '13'], correctIndex: 0 },
  { topic: 'fibonacci', language: 'python', question: "Which Python feature makes 'a, b = b, a+b' possible in one line?", options: ['List comprehension', 'Tuple unpacking', 'Lambda functions', 'Decorators'], correctIndex: 1 },
  { topic: 'fibonacci', language: 'java', question: 'What data type is often used for large Fibonacci numbers in Java?', options: ['int', 'long', 'char', 'boolean'], correctIndex: 1 },
  { topic: 'fibonacci', language: 'java', question: 'Which loop is typically used to generate Fibonacci numbers iteratively in Java?', options: ['for loop', 'no loop needed', 'switch', 'try block'], correctIndex: 0 },
  { topic: 'fibonacci', language: 'cpp', question: 'What is the time complexity of generating n Fibonacci numbers iteratively?', options: ['O(n)', 'O(n^2)', 'O(log n)', 'O(2^n)'], correctIndex: 0 },
  { topic: 'fibonacci', language: 'cpp', question: 'Which two values are typically tracked in an iterative C++ Fibonacci solution?', options: ['Only one variable', 'The previous two numbers', 'The array index only', 'The loop counter only'], correctIndex: 1 },

 
  { topic: 'prime number', language: 'javascript', question: 'Which JS operator is used to check divisibility (remainder)?', options: ['/', '%', '//', '**'], correctIndex: 1 },
  { topic: 'prime number', language: 'javascript', question: 'Which of these is a prime number?', options: ['4', '6', '7', '9'], correctIndex: 2 },
  { topic: 'prime number', language: 'python', question: 'Which Python operator gives the remainder of a division?', options: ['/', '%', '//', '**'], correctIndex: 1 },
  { topic: 'prime number', language: 'python', question: 'Is 1 considered a prime number?', options: ['Yes', 'No', 'Only in Python', 'Only if odd'], correctIndex: 1 },
  { topic: 'prime number', language: 'java', question: 'Which Java operator gives the remainder of a division?', options: ['/', '%', '//', '**'], correctIndex: 1 },
  { topic: 'prime number', language: 'java', question: 'What is a prime number?', options: ['Any even number', 'A number divisible only by 1 and itself', 'Any number above 10', 'A number divisible by 2'], correctIndex: 1 },
  { topic: 'prime number', language: 'cpp', question: 'Which C++ header provides the sqrt() function commonly used in prime checks?', options: ['<cmath>', '<vector>', '<map>', '<string>'], correctIndex: 0 },
  { topic: 'prime number', language: 'cpp', question: 'Which of these is a prime number?', options: ['4', '6', '7', '9'], correctIndex: 2 },

  // ══════════════ REVERSE STRING (js/python/java/cpp) ══════════════
  { topic: 'reverse string', language: 'javascript', question: 'Which chain of methods reverses a string in JavaScript?', options: ['str.reverse()', "str.split('').reverse().join('')", 'str.flip()', 'str.invert()'], correctIndex: 1 },
  { topic: 'reverse string', language: 'javascript', question: "Why can't you call .reverse() directly on a JS string?", options: ["Strings are immutable and don't have a reverse() method", "JS doesn't support reversing", 'It is a syntax error', 'Only numbers can be reversed'], correctIndex: 0 },
  { topic: 'reverse string', language: 'python', question: 'Which slicing syntax reverses a string in Python?', options: ['s[::-1]', 's.reverse()', 'reverse(s)', 's[::1]'], correctIndex: 0 },
  { topic: 'reverse string', language: 'python', question: 'Are strings mutable or immutable in Python?', options: ['Mutable', 'Immutable', 'Depends on length', 'Only mutable in loops'], correctIndex: 1 },
  { topic: 'reverse string', language: 'java', question: 'Which class provides a built-in reverse() method for strings in Java?', options: ['String', 'StringBuilder', 'Character', 'Integer'], correctIndex: 1 },
  { topic: 'reverse string', language: 'java', question: 'Why is StringBuilder preferred over String for building a reversed string in Java?', options: ['Strings are immutable, so StringBuilder is more efficient', 'StringBuilder is required by syntax', "String doesn't support characters", 'No real reason'], correctIndex: 0 },
  { topic: 'reverse string', language: 'cpp', question: 'Which function from <algorithm> reverses a string in C++?', options: ['reverse()', 'flip()', 'invert()', 'swap()'], correctIndex: 0 },
  { topic: 'reverse string', language: 'cpp', question: 'What two arguments does reverse() need to reverse a full C++ string str?', options: ['str.begin(), str.end()', 'str[0], str[-1]', 'str.first, str.last', 'str.start, str.stop'], correctIndex: 0 },

  { topic: 'nested loop', language: 'javascript', question: 'In a nested loop, how many total inner iterations occur if both loops run 5 times?', options: ['5', '10', '25', '1'], correctIndex: 2 },
  { topic: 'nested loop', language: 'javascript', question: 'What is a nested loop commonly used to build?', options: ['A single value', 'A grid or table structure like a multiplication table', 'A function', 'A class'], correctIndex: 1 },
  { topic: 'nested loop', language: 'python', question: "In Python, how is a nested for loop's inner block identified?", options: ['Curly braces', 'Additional indentation', 'Parentheses', 'Semicolons'], correctIndex: 1 },
  { topic: 'nested loop', language: 'python', question: 'If the outer loop runs 3 times and the inner loop runs 4 times, how many total inner iterations occur?', options: ['7', '12', '3', '4'], correctIndex: 1 },
  { topic: 'nested loop', language: 'java', question: 'Nested loops in Java are loops that are:', options: ['Placed one after another', 'Placed inside another loop', 'Combined into a single loop', 'Not allowed in Java'], correctIndex: 1 },
  { topic: 'nested loop', language: 'java', question: 'What is the time complexity of a simple nested loop over n items each?', options: ['O(n)', 'O(n^2)', 'O(log n)', 'O(1)'], correctIndex: 1 },
  { topic: 'nested loop', language: 'cpp', question: 'Nested loops in C++ are typically used to iterate over:', options: ['A single array', '2D structures like grids or matrices', 'Only strings', 'Only numbers'], correctIndex: 1 },
  { topic: 'nested loop', language: 'cpp', question: "What happens if you use 'break' inside the inner loop of a nested loop in C++?", options: ['It exits both loops', 'It exits only the inner loop', 'It causes an error', 'It skips to the next outer iteration only'], correctIndex: 1 },


  { topic: 'binary search', language: 'javascript', question: 'What is a requirement for binary search to work correctly?', options: ['The array must be sorted', 'The array must be empty', 'The array must contain only strings', 'The array must be unsorted'], correctIndex: 0 },
  { topic: 'binary search', language: 'javascript', question: 'What is the time complexity of binary search?', options: ['O(n)', 'O(log n)', 'O(n^2)', 'O(1)'], correctIndex: 1 },
  { topic: 'binary search', language: 'python', question: 'In binary search, what happens when arr[mid] is greater than the target?', options: ['Search the right half', 'Search the left half', 'Stop searching', 'Restart from index 0'], correctIndex: 1 },
  { topic: 'binary search', language: 'python', question: 'Which Python operator ensures integer division when computing mid?', options: ['/', '//', '%', '**'], correctIndex: 1 },
  { topic: 'binary search', language: 'java', question: "What does binary search return in the given Java example if the target isn't found?", options: ['0', '-1', 'null', 'An exception'], correctIndex: 1 },
  { topic: 'binary search', language: 'java', question: 'Binary search repeatedly divides the search range by what factor?', options: ['2', '3', '10', 'n'], correctIndex: 0 },
  { topic: 'binary search', language: 'cpp', question: 'Which C++ library provides a built-in binary_search() function?', options: ['<algorithm>', '<vector>', '<map>', '<string>'], correctIndex: 0 },
  { topic: 'binary search', language: 'cpp', question: 'Why is binary search generally faster than linear search on large sorted data?', options: ['It checks every element', 'It eliminates half the remaining elements each step', 'It uses more memory', 'It sorts the array first'], correctIndex: 1 },

 
  { topic: 'linear search', language: 'javascript', question: 'Does linear search require the array to be sorted?', options: ['Yes, always', 'No, it works on unsorted arrays too', 'Only for numbers', 'Only for strings'], correctIndex: 1 },
  { topic: 'linear search', language: 'javascript', question: 'What is the worst-case time complexity of linear search?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'], correctIndex: 2 },
  { topic: 'linear search', language: 'python', question: 'In the worst case, how many comparisons does linear search make on a list of size n?', options: ['1', 'log(n)', 'n', 'n^2'], correctIndex: 2 },
  { topic: 'linear search', language: 'python', question: "What does linear search return if the target isn't found in the given Python example?", options: ['None', '-1', '0', 'An exception'], correctIndex: 1 },
  { topic: 'linear search', language: 'java', question: 'Linear search checks elements in what order?', options: ['Randomly', 'One by one from the start', 'From the middle outward', 'Only even indices'], correctIndex: 1 },
  { topic: 'linear search', language: 'java', question: 'When is linear search preferred over binary search?', options: ['When the data is unsorted or small', 'Always', 'Never', 'Only for strings'], correctIndex: 0 },
  { topic: 'linear search', language: 'cpp', question: 'Which loop typically implements linear search in C++?', options: ['A single for loop over the array', 'A nested loop always', 'A while(true) loop only', 'No loop needed'], correctIndex: 0 },
  { topic: 'linear search', language: 'cpp', question: 'What is returned by the given C++ linear search example when the target is not found?', options: ['0', '-1', 'NULL only', 'An exception'], correctIndex: 1 },

  { topic: 'palindrome check', language: 'javascript', question: 'What defines a palindrome?', options: ['It reads the same forwards and backwards', 'It contains only vowels', 'It is always a number', 'It has an even length'], correctIndex: 0 },
  { topic: 'palindrome check', language: 'javascript', question: 'Why does the example lowercase and strip non-alphanumeric characters before checking?', options: ['To make the check case-insensitive and ignore punctuation/spaces', 'It is required by JavaScript syntax', 'To make the string shorter', 'No real reason'], correctIndex: 0 },
  { topic: 'palindrome check', language: 'python', question: 'Which slicing technique is used to reverse a string for a Python palindrome check?', options: ['s[::-1]', 's.reverse()', 'reverse(s)', 's.flip()'], correctIndex: 0 },
  { topic: 'palindrome check', language: 'python', question: "Is 'racecar' a palindrome?", options: ['Yes', 'No', 'Only in Python', 'Only if capitalized'], correctIndex: 0 },
  { topic: 'palindrome check', language: 'java', question: 'Which method reverses a string built with StringBuilder in Java?', options: ['reverse()', 'flip()', 'invert()', 'swap()'], correctIndex: 0 },
  { topic: 'palindrome check', language: 'java', question: 'Which String method removes non-alphanumeric characters using a regex in Java?', options: ['replaceAll()', 'remove()', 'strip()', 'filter()'], correctIndex: 0 },
  { topic: 'palindrome check', language: 'cpp', question: 'Which <algorithm> function is used to reverse a string copy for palindrome checking in C++?', options: ['reverse()', 'flip()', 'invert()', 'swap()'], correctIndex: 0 },
  { topic: 'palindrome check', language: 'cpp', question: 'What does the C++ example compare to determine if a string is a palindrome?', options: ['The string with its reversed copy', 'The string length only', 'The first and last character only', 'Nothing, it always returns true'], correctIndex: 0 },

 
  { topic: 'even odd check', language: 'javascript', question: 'Which operator determines if a number is even or odd?', options: ['/', '%', '*', '**'], correctIndex: 1 },
  { topic: 'even odd check', language: 'javascript', question: 'What does num % 2 equal for an even number?', options: ['1', '0', '2', '-1'], correctIndex: 1 },
  { topic: 'even odd check', language: 'python', question: 'Which operator gives the remainder in Python?', options: ['/', '%', '//', '**'], correctIndex: 1 },
  { topic: 'even odd check', language: 'python', question: 'What is 7 % 2 in Python?', options: ['0', '1', '3', '2'], correctIndex: 1 },
  { topic: 'even odd check', language: 'java', question: 'Which operator checks divisibility by 2 in Java?', options: ['/', '%', '*', '**'], correctIndex: 1 },
  { topic: 'even odd check', language: 'java', question: 'What does the ternary operator do in the Java even/odd example?', options: ['Loops through numbers', 'Returns one of two values based on a condition', 'Declares a variable', 'Throws an exception'], correctIndex: 1 },
  { topic: 'even odd check', language: 'cpp', question: 'Which operator gives the remainder in C++?', options: ['/', '%', '*', '**'], correctIndex: 1 },
  { topic: 'even odd check', language: 'cpp', question: 'What is the result of 10 % 2 in C++?', options: ['0', '1', '5', '2'], correctIndex: 0 },

 
  { topic: 'swap numbers', language: 'javascript', question: 'Which modern JS syntax swaps two variables without a temp variable?', options: ['Array destructuring: [a,b]=[b,a]', 'a.swap(b)', 'swap(a,b)', 'a <-> b'], correctIndex: 0 },
  { topic: 'swap numbers', language: 'javascript', question: 'If a=5 and b=10, what are their values after [a,b]=[b,a]?', options: ['a=5,b=10', 'a=10,b=5', 'a=0,b=0', 'Error'], correctIndex: 1 },
  { topic: 'swap numbers', language: 'python', question: 'How do you swap two variables in a single line in Python?', options: ['a, b = b, a', 'swap(a,b)', 'a <-> b', 'a.swap(b)'], correctIndex: 0 },
  { topic: 'swap numbers', language: 'python', question: 'Does Python require a temporary variable to swap two values?', options: ['Yes, always', 'No, tuple assignment handles it', 'Only for strings', 'Only for numbers'], correctIndex: 1 },
  { topic: 'swap numbers', language: 'java', question: "Since Java doesn't support tuple unpacking, what's needed to swap two variables?", options: ['A temporary variable', 'Nothing, use a.swap(b)', 'The XOR operator only', 'It is not possible in Java'], correctIndex: 0 },
  { topic: 'swap numbers', language: 'java', question: 'After swapping a=5 and b=10 using a temp variable in Java, what is a?', options: ['5', '10', '0', '15'], correctIndex: 1 },
  { topic: 'swap numbers', language: 'cpp', question: 'Which standard library function can swap two variables directly in C++?', options: ['swap()', 'exchange()', 'flip()', 'reverse()'], correctIndex: 0 },
  { topic: 'swap numbers', language: 'cpp', question: 'Which header provides the swap() function in C++?', options: ['<algorithm> or <utility>', '<vector>', '<map>', '<string>'], correctIndex: 0 },


  { topic: 'count vowels', language: 'javascript', question: 'Which JS method with a regex counts vowel matches in a string?', options: ['str.match(/[aeiou]/g)', "str.count('aeiou')", 'str.vowels()', 'str.find(/aeiou/)'], correctIndex: 0 },
  { topic: 'count vowels', language: 'javascript', question: 'Why does the example convert the string to lowercase first?', options: ['To count both uppercase and lowercase vowels consistently', 'It is required by JS syntax', 'To make the string shorter', 'No real reason'], correctIndex: 0 },
  { topic: 'count vowels', language: 'python', question: 'Which Python expression checks if a character is a vowel?', options: ["ch in 'aeiou'", 'ch == vowel', 'ch.isVowel()', 'vowel(ch)'], correctIndex: 0 },
  { topic: 'count vowels', language: 'python', question: "What does sum(1 for ch in s if ch in 'aeiou') do in Python?", options: ['Counts vowels in the string', 'Reverses the string', 'Removes vowels', 'Counts consonants'], correctIndex: 0 },
  { topic: 'count vowels', language: 'java', question: "Which Java String method checks if a character exists within 'aeiou'?", options: ['indexOf()', 'contains()', 'find()', 'search()'], correctIndex: 0 },
  { topic: 'count vowels', language: 'java', question: 'Which method converts a Java String to a char array for iteration?', options: ['toCharArray()', 'split()', 'chars()', 'toArray()'], correctIndex: 0 },
  { topic: 'count vowels', language: 'cpp', question: 'Which C++ function converts a character to lowercase before checking if it is a vowel?', options: ['tolower()', 'lower()', 'toLowerCase()', 'downcase()'], correctIndex: 0 },
  { topic: 'count vowels', language: 'cpp', question: 'How do you iterate over each character of a string in a C++ range-based for loop?', options: ['for (char c : str)', 'for (c in str)', 'foreach (c in str)', 'for str.each(c)'], correctIndex: 0 },

 
  { topic: 'recursion example', language: 'javascript', question: 'What is required for a recursive function to eventually stop?', options: ['A base case', 'An infinite loop', 'A while loop', 'Multiple parameters'], correctIndex: 0 },
  { topic: 'recursion example', language: 'javascript', question: 'What happens if a recursive function has no base case?', options: ['It runs once', 'It causes a stack overflow from infinite recursion', 'It returns undefined', 'It runs faster'], correctIndex: 1 },
  { topic: 'recursion example', language: 'python', question: 'In the recursive factorial example, what is the base case?', options: ['n <= 1 returns 1', 'n == 0 returns 0', 'There is no base case', 'n returns n'], correctIndex: 0 },
  { topic: 'recursion example', language: 'python', question: 'Recursion in Python relies on a function doing what?', options: ['Calling itself with a smaller input', 'Looping with a for statement', 'Never returning', 'Using global variables only'], correctIndex: 0 },
  { topic: 'recursion example', language: 'java', question: 'What Java structure does each recursive call use to track its own variables?', options: ['The heap only', 'The call stack', 'A HashMap', 'A static field'], correctIndex: 1 },
  { topic: 'recursion example', language: 'java', question: 'What can happen with excessive recursion depth in Java?', options: ['Nothing, it is unlimited', 'A StackOverflowError', 'A compile error', 'Faster execution'], correctIndex: 1 },
  { topic: 'recursion example', language: 'cpp', question: 'In the C++ recursive factorial example, what does factorial(1) return?', options: ['0', '1', 'n', 'Undefined'], correctIndex: 1 },
  { topic: 'recursion example', language: 'cpp', question: 'Recursive functions in C++ can be less efficient than loops due to what overhead?', options: ['Function call overhead on the stack', 'No overhead at all', 'Compilation errors', 'Memory leaks always'], correctIndex: 0 },

 
  { topic: 'login form', language: 'html', question: 'Which HTML input type is used for a password field?', options: ['text', 'password', 'hidden', 'email'], correctIndex: 1 },
  { topic: 'login form', language: 'html', question: 'Which HTML element wraps the login fields for submission?', options: ['<form>', '<div> only', '<section>', '<input>'], correctIndex: 0 },
  { topic: 'login form', language: 'css', question: 'Which CSS property adds rounded corners to the login card?', options: ['border-radius', 'corner-radius', 'round', 'border-style'], correctIndex: 0 },
  { topic: 'login form', language: 'css', question: 'Which CSS pseudo-class styles an input when it is focused?', options: [':focus', '::before', '!important only', ':hover only'], correctIndex: 0 },
  { topic: 'login form', language: 'javascript', question: 'Which regex-based check validates an email format in the JS example?', options: ['emailRegex.test(email)', 'email.isValid()', 'validate(email)', 'email.check()'], correctIndex: 0 },
  { topic: 'login form', language: 'javascript', question: 'Where does the example store the auth token after a successful login?', options: ['localStorage', 'A cookie only', 'sessionStorage only', 'A global variable'], correctIndex: 0 },


  { topic: 'personal portfolio', language: 'html', question: 'Which HTML element is used for the main introductory area in the portfolio template?', options: ["<div class='hero'>", '<footer>', '<nav>', '<aside>'], correctIndex: 0 },
  { topic: 'personal portfolio', language: 'html', question: "Which attribute links a nav item to a section with id='projects'?", options: ["href='#projects'", "link='projects'", "goto='projects'", "target='projects'"], correctIndex: 0 },
  { topic: 'personal portfolio', language: 'css', question: 'Which CSS property creates the responsive project card grid?', options: ['display: grid', 'display: block', 'display: inline', 'float: left'], correctIndex: 0 },
  { topic: 'personal portfolio', language: 'css', question: 'Which CSS property creates the hover lift effect on portfolio cards?', options: ['transform: translateY()', 'position: absolute', 'opacity: 0', 'z-index'], correctIndex: 0 },
  { topic: 'personal portfolio', language: 'javascript', question: 'Which JS method smoothly scrolls to a section when a nav link is clicked?', options: ["scrollIntoView({behavior:'smooth'})", 'scrollTo()', 'goTo()', 'jumpTo()'], correctIndex: 0 },
  { topic: 'personal portfolio', language: 'javascript', question: 'Which event listener type is used for the smooth-scroll nav links?', options: ['click', 'hover', 'load', 'submit'], correctIndex: 0 },

  { topic: 'print hello', language: 'javascript', question: 'Which function prints output to the browser console in JavaScript?', options: ['console.log()', 'print()', 'echo()', 'System.out()'], correctIndex: 0 },
  { topic: 'print hello', language: 'javascript', question: 'console.log() accepts how many arguments?', options: ['Only one', 'Multiple, comma-separated', 'Zero', 'Exactly two'], correctIndex: 1 },
  { topic: 'print hello', language: 'html', question: "Which HTML tag displays the largest heading, like 'Hello, World!'?", options: ['<h1>', '<p>', '<span>', '<div>'], correctIndex: 0 },
  { topic: 'print hello', language: 'html', question: 'Which tag would you use for the welcoming paragraph text below the heading?', options: ['<p>', '<h1>', '<title>', '<meta>'], correctIndex: 0 },
  { topic: 'print hello', language: 'css', question: 'Which CSS technique creates a gradient text effect for the heading?', options: ['background-clip: text with -webkit-text-fill-color: transparent', 'color: gradient', 'text-gradient: true', 'font-gradient'], correctIndex: 0 },
  { topic: 'print hello', language: 'css', question: 'Which CSS property controls the font weight of the heading?', options: ['font-weight', 'font-style', 'text-weight', 'weight'], correctIndex: 0 },

  { topic: 'html template', language: 'html', question: 'Which meta tag ensures proper mobile responsiveness?', options: ["<meta name='viewport' content='width=device-width, initial-scale=1.0'>", "<meta charset='UTF-8'>", "<meta name='robots'>", "<meta http-equiv='refresh'>"], correctIndex: 0 },
  { topic: 'html template', language: 'html', question: 'Which declaration must every HTML document start with?', options: ['<!DOCTYPE html>', '<html>', '<head>', '<meta>'], correctIndex: 0 },
  { topic: 'html template', language: 'css', question: 'What does the universal selector "* { margin:0; padding:0; }" commonly do?', options: ['Resets default browser spacing on all elements', 'Deletes all elements', 'Hides all elements', 'Adds spacing to all elements'], correctIndex: 0 },
  { topic: 'html template', language: 'css', question: 'Which property makes scrolling between anchor links smooth in the template?', options: ['scroll-behavior: smooth', 'scroll-smooth: true', 'behavior: smooth-scroll', 'transition: scroll'], correctIndex: 0 },

  
  { topic: 'fetch api', language: 'javascript', question: "Which keyword pairs with 'await' to handle asynchronous fetch calls?", options: ['async', 'sync', 'defer', 'promise'], correctIndex: 0 },
  { topic: 'fetch api', language: 'javascript', question: 'Which fetch() response method parses the body as JSON?', options: ['response.json()', 'response.parse()', 'response.text()', 'response.data()'], correctIndex: 0 }

];

async function seed() {
  await connectDB();
  await Assessment.deleteMany({});
  await Assessment.insertMany(questions);
  console.log(`✅ Seeded ${questions.length} assessment questions across ${new Set(questions.map(q => q.topic)).size} topics.`);
  mongoose.connection.close();
}

seed();