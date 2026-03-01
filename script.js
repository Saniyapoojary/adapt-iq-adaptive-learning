/* ─────────────────────────────────────────
   AdaptIQ — Adaptive Learning System
   script.js
   Contains:
     - Question Bank
     - Q-Learning Engine (Bellman update, epsilon-greedy)
     - App State
     - UI Helpers
     - Quiz Logic
     - Results Logic
     - Event Handlers
───────────────────────────────────────── */

// ═══════════════════════════════════════════
// QUESTION BANK
// ═══════════════════════════════════════════
const QUESTIONS = {
  python: {
    easy: [
      { q:"What symbol is used to write a comment in Python?", code:null, opts:["//","/* */","#","--"], ans:2, exp:"In Python, # marks the start of a comment." },
      { q:"What is the output of: print(2 + 3 * 2)?", code:null, opts:["10","8","7","12"], ans:1, exp:"Python follows order of operations: 3*2=6, then 2+6=8." },
      { q:"Which of these is a valid Python variable name?", code:null, opts:["2myVar","my-var","my_var","my var"], ans:2, exp:"Variable names can use letters, digits and underscores, but cannot start with a digit or contain spaces/hyphens." },
      { q:"What does len('hello') return?", code:null, opts:["4","5","6","hello"], ans:1, exp:"len() counts the number of characters. 'hello' has 5 characters." },
      { q:"What is the correct way to print 'Hello' in Python 3?", code:null, opts:["echo 'Hello'","print 'Hello'","print('Hello')","console.log('Hello')"], ans:2, exp:"In Python 3, print is a function and requires parentheses." },
    ],
    medium: [
      { q:"What is the output of this code?", code:"x = [1, 2, 3, 4, 5]\nprint(x[1:4])", opts:["[1,2,3]","[2,3,4]","[2,3,4,5]","[1,2,3,4]"], ans:1, exp:"List slicing x[1:4] returns elements at indices 1, 2, 3 — not including index 4." },
      { q:"What will the following print?", code:"d = {'a':1,'b':2}\nprint(d.get('c', 0))", opts:["None","KeyError","0","c"], ans:2, exp:"dict.get(key, default) returns the default value (0) when key 'c' is not found." },
      { q:"What does this list comprehension produce?", code:"result = [x**2 for x in range(4)]", opts:["[1,4,9,16]","[0,1,4,9]","[0,1,2,3]","[1,2,3,4]"], ans:1, exp:"range(4) gives 0,1,2,3. Squaring each: 0,1,4,9." },
      { q:"What does the * operator do here?", code:"def f(*args):\n    return sum(args)\nprint(f(1,2,3))", opts:["Syntax error","Multiplies args","Collects positional args into a tuple","Returns 0"], ans:2, exp:"*args packs all positional arguments into a tuple, so sum([1,2,3]) = 6." },
      { q:"What is the result?", code:"s = 'Python'\nprint(s[::-1])", opts:["Python","nohtyP","P","Error"], ans:1, exp:"[::-1] is a slice with step -1, which reverses the string." },
    ],
    hard: [
      { q:"What will this print?", code:"x = [1, 2, 3]\ny = x\ny.append(4)\nprint(x)", opts:["[1,2,3]","[1,2,3,4]","[4]","Error"], ans:1, exp:"Lists are assigned by reference. y = x makes both variables point to the same list, so appending to y also changes x." },
      { q:"What does this decorator output?", code:"def dec(f):\n    def wrap(*a):\n        print('A')\n        return f(*a)\n    return wrap\n@dec\ndef hello():\n    print('B')\nhello()", opts:["B only","A only","A then B","B then A"], ans:2, exp:"The decorator wraps hello(), so calling hello() first runs wrap() which prints 'A', then calls original f() which prints 'B'." },
      { q:"What is printed by this generator?", code:"def gen():\n    for i in range(3):\n        yield i * 2\nprint(list(gen()))", opts:["[0,2,4]","[0,1,2]","[2,4,6]","generator object"], ans:0, exp:"yield produces values lazily. 0*2=0, 1*2=2, 2*2=4. list() forces evaluation." },
      { q:"What does this output?", code:"a = lambda x: x if x>0 else -x\nprint(a(-5), a(3))", opts:["5 3","−5 3","-5 -3","5 -3"], ans:0, exp:"This lambda is an absolute value function. a(-5) returns 5 (since -5 is not >0, returns -(-5)=5). a(3) returns 3." },
      { q:"What is the MRO output?", code:"class A: pass\nclass B(A): pass\nclass C(A): pass\nclass D(B,C): pass\nprint([x.__name__ for x in D.__mro__])", opts:["[D,B,C,A,object]","[D,A,B,C,object]","[D,C,B,A,object]","[object,A,B,C,D]"], ans:0, exp:"Python's C3 linearization MRO: D → B → C → A → object." },
    ],
  },
  loops: {
    easy: [
      { q:"How many times does this loop execute?", code:"for i in range(5):\n    print(i)", opts:["4","5","6","0"], ans:1, exp:"range(5) generates 0,1,2,3,4 — that's 5 iterations." },
      { q:"What keyword immediately stops a loop?", code:null, opts:["stop","exit","break","return"], ans:2, exp:"break exits the loop immediately, regardless of the loop condition." },
      { q:"What does 'continue' do inside a loop?", code:null, opts:["Stops the loop","Skips the current iteration","Restarts from the beginning","Pauses execution"], ans:1, exp:"continue skips the rest of the current iteration and moves to the next one." },
      { q:"What is the output?", code:"for i in range(3):\n    print(i, end=' ')", opts:["0 1 2 3","1 2 3","0 1 2","1 2 3 "], ans:2, exp:"range(3) gives 0,1,2. The end=' ' puts a space instead of newline." },
      { q:"Which loop is better when the number of iterations is unknown?", code:null, opts:["for loop","while loop","do-while loop","nested loop"], ans:1, exp:"A while loop runs as long as a condition is True, making it ideal when the iteration count is unknown." },
    ],
    medium: [
      { q:"What does this while loop print?", code:"x = 10\nwhile x > 7:\n    x -= 1\nprint(x)", opts:["10","8","7","6"], ans:2, exp:"Loop runs while x > 7: x becomes 9, 8, 7. When x=7, 7>7 is False, loop exits. Prints 7." },
      { q:"What is the output?", code:"total = 0\nfor n in [1,2,3,4,5]:\n    if n % 2 == 0:\n        total += n\nprint(total)", opts:["15","6","9","10"], ans:1, exp:"Only even numbers added: 2+4=6." },
      { q:"What does range(2, 10, 3) produce?", code:null, opts:["[2,3,4,5]","[2,5,8]","[2,5,8,11]","[3,6,9]"], ans:1, exp:"range(start, stop, step): starting at 2, step 3: 2, 5, 8. (11 ≥ 10 so stops)." },
      { q:"What is the output of this nested loop?", code:"for i in range(2):\n    for j in range(2):\n        print(i,j)", opts:["(0,0)(0,1)(1,0)(1,1)","(0,0)(1,1)","(0,1)(0,1)","(0,0)(1,0)"], ans:0, exp:"Outer i=0: j=0,1. Outer i=1: j=0,1. Gives 4 pairs." },
      { q:"What does enumerate() do?", code:null, opts:["Reverses a list","Returns index-value pairs","Sorts a list","Converts to dictionary"], ans:1, exp:"enumerate(iterable) returns (index, value) tuples, useful for tracking position in a loop." },
    ],
    hard: [
      { q:"What is the output?", code:"result = [i*2 for i in range(5) if i%2!=0]\nprint(result)", opts:["[2,6]","[0,2,4,6,8]","[1,3]","[2,4,6,8]"], ans:0, exp:"Odd values in range(5): 1,3. Doubled: 2,6." },
      { q:"How can you iterate over a dictionary's keys AND values?", code:null, opts:["for k in d","for k,v in d.values()","for k,v in d.items()","for k,v in d.keys()"], ans:2, exp:"dict.items() returns (key,value) pairs for unpacking in a for loop." },
      { q:"What does this generator expression do?", code:"gen = (x**2 for x in range(10))\nprint(next(gen))", opts:["100","0","1","Prints all squares"], ans:1, exp:"A generator is lazy. next() yields one value at a time. First call yields 0**2 = 0." },
      { q:"What is the output?", code:"i = 0\nwhile True:\n    if i == 3:\n        break\n    i += 1\nprint(i)", opts:["0","2","3","infinite loop"], ans:2, exp:"Loop increments i. When i reaches 3, break is executed and the loop exits with i=3." },
      { q:"What is a 'sentinel value' in loop design?", code:null, opts:["A loop counter","A special value that signals loop termination","A default initial value","A variable that tracks iterations"], ans:1, exp:"A sentinel value is a special marker value checked inside a loop to signal that the loop should stop." },
    ],
  },
  functions: {
    easy: [
      { q:"What keyword defines a function?", code:null, opts:["function","def","func","define"], ans:1, exp:"In Python, functions are defined using the 'def' keyword." },
      { q:"What does a function return by default?", code:null, opts:["0","''","None","False"], ans:2, exp:"If a function has no return statement, it implicitly returns None." },
      { q:"What is the output?", code:"def add(a, b):\n    return a + b\nprint(add(3, 4))", opts:["34","7","3","4"], ans:1, exp:"The function adds a=3 and b=4 and returns 7." },
      { q:"What are parameters?", code:null, opts:["Values passed when calling","Variables in function definition","Return values","Local constants"], ans:1, exp:"Parameters are the variable names listed in the function definition. Arguments are the actual values passed." },
      { q:"What is a 'return' statement?", code:null, opts:["Prints the result","Ends the program","Sends a value back to the caller","Stores a variable globally"], ans:2, exp:"return exits the function and optionally sends a value back to wherever the function was called." },
    ],
    medium: [
      { q:"What is the output?", code:"def f(x, y=5):\n    return x * y\nprint(f(3))", opts:["3","5","15","Error"], ans:2, exp:"y has a default value of 5. Calling f(3) uses x=3, y=5, returning 15." },
      { q:"What does **kwargs capture?", code:null, opts:["All positional args","All keyword args as a dict","A single dict arg","Variable integers"], ans:1, exp:"**kwargs collects all keyword arguments into a dictionary." },
      { q:"What is the output?", code:"def square(n):\n    return n ** 2\nnums = [1, 2, 3, 4]\nresult = list(map(square, nums))\nprint(result)", opts:["[1,4,9,16]","[2,4,6,8]","[1,2,3,4]","[1,8,27,64]"], ans:0, exp:"map() applies square() to each element: 1,4,9,16." },
      { q:"What is a lambda function?", code:null, opts:["A named function","An anonymous single-expression function","A recursive function","A built-in function"], ans:1, exp:"A lambda is an anonymous function defined in a single line using the lambda keyword." },
      { q:"What is the output?", code:"x = 10\ndef foo():\n    x = 20\n    print(x)\nfoo()\nprint(x)", opts:["20 20","10 10","20 10","10 20"], ans:2, exp:"Inside foo(), x=20 is a local variable. Outside, global x=10 is unchanged." },
    ],
    hard: [
      { q:"What does this closure return?", code:"def make_adder(n):\n    def adder(x):\n        return x + n\n    return adder\nadd5 = make_adder(5)\nprint(add5(3))", opts:["5","3","8","Error"], ans:2, exp:"make_adder(5) creates a closure capturing n=5. Calling add5(3) returns 3+5=8." },
      { q:"What is printed?", code:"def counter():\n    count = 0\n    def inc():\n        nonlocal count\n        count += 1\n        return count\n    return inc\nc = counter()\nprint(c(), c())", opts:["0 0","1 1","1 2","0 1"], ans:2, exp:"nonlocal lets inc() modify the outer count. First call: 0+1=1. Second call: 1+1=2." },
      { q:"What does functools.lru_cache do?", code:null, opts:["Converts to async","Memoizes results","Creates threads","Adds logging"], ans:1, exp:"lru_cache caches function results so identical calls are returned from cache without re-computing." },
      { q:"What is the output?", code:"def f(lst=[]):\n    lst.append(1)\n    return lst\nprint(f())\nprint(f())", opts:["[1][1]","[1][1,1]","[1,1][1,1]","Error"], ans:1, exp:"Default mutable arguments are created ONCE. lst=[] is shared across calls, so second call appends again: [1,1]." },
      { q:"What is a decorator in Python?", code:null, opts:["A class attribute","A function that wraps another function","A type annotation","A module alias"], ans:1, exp:"A decorator is a function that takes another function as input and returns a modified version of it." },
    ],
  },
  oop: {
    easy: [
      { q:"What keyword creates a class?", code:null, opts:["class","object","type","struct"], ans:0, exp:"The 'class' keyword is used to define a new class in Python." },
      { q:"What is __init__ used for?", code:null, opts:["Deleting an object","Initializing attributes","Printing an object","Comparing objects"], ans:1, exp:"__init__ is the constructor method, called automatically when an object is created to initialize its attributes." },
      { q:"What does 'self' refer to?", code:null, opts:["The class itself","The parent class","The current object instance","A global variable"], ans:2, exp:"'self' is a reference to the current instance of the class, allowing access to its attributes and methods." },
      { q:"How do you create an object of class Dog?", code:"class Dog:\n    def __init__(self, name):\n        self.name = name", opts:["Dog.create('Rex')","Dog('Rex')","new Dog('Rex')","Dog.init('Rex')"], ans:1, exp:"Objects are created by calling the class like a function: Dog('Rex') calls __init__ automatically." },
      { q:"What is a method?", code:null, opts:["A class variable","A function defined inside a class","A module import","A return statement"], ans:1, exp:"A method is a function defined inside a class that operates on instances of that class." },
    ],
    medium: [
      { q:"What is inheritance?", code:null, opts:["Copying code between files","A class acquiring attributes from a parent class","Hiding data inside functions","Creating multiple objects"], ans:1, exp:"Inheritance allows a child class to inherit attributes and methods from a parent class." },
      { q:"What is the output?", code:"class Animal:\n    def speak(self):\n        return '...'\nclass Dog(Animal):\n    def speak(self):\n        return 'Woof'\nprint(Dog().speak())", opts:["...","Woof","None","Error"], ans:1, exp:"Dog overrides speak(). When called on a Dog instance, the overridden method returns 'Woof'." },
      { q:"What does @property allow?", code:null, opts:["Makes attribute private","Access a method like an attribute","Creates a static method","Deletes an attribute"], ans:1, exp:"@property lets you define a method but call it without parentheses, like accessing an attribute." },
      { q:"What is encapsulation?", code:null, opts:["Inheriting from a class","Hiding data inside a class","Creating multiple instances","Overriding methods"], ans:1, exp:"Encapsulation bundles data (attributes) and methods together in a class, hiding internal implementation details." },
      { q:"What is the output?", code:"class Counter:\n    count = 0\n    def __init__(self):\n        Counter.count += 1\na = Counter()\nb = Counter()\nprint(Counter.count)", opts:["0","1","2","Error"], ans:2, exp:"count is a class variable shared across all instances. Each __init__ increments it. Two objects created → count=2." },
    ],
    hard: [
      { q:"What is the output?", code:"class A:\n    x = 10\na = A()\na.x = 20\nprint(A.x, a.x)", opts:["20 20","10 10","10 20","20 10"], ans:2, exp:"a.x = 20 creates an instance attribute that shadows the class attribute. A.x remains 10; a.x is now 20." },
      { q:"What is the difference between @staticmethod and @classmethod?", code:null, opts:["No difference","staticmethod has no access to class; classmethod receives cls","classmethod is inherited; staticmethod is not","classmethod is faster"], ans:1, exp:"staticmethod receives no implicit first argument. classmethod receives the class (cls) as the first argument." },
      { q:"What does __str__ define?", code:null, opts:["How the object is hashed","The string returned by str()","How objects are compared","The memory address"], ans:1, exp:"__str__ defines the human-readable string representation returned when str() or print() is called on an object." },
      { q:"What is multiple inheritance?", code:null, opts:["One class with many objects","A class inheriting from more than one parent","A method overriding another","Instantiating a class multiple times"], ans:1, exp:"Multiple inheritance allows a class to inherit from more than one parent class simultaneously." },
      { q:"What design pattern does this use?", code:"class DB:\n    _instance = None\n    def __new__(cls):\n        if not cls._instance:\n            cls._instance = super().__new__(cls)\n        return cls._instance", opts:["Factory","Observer","Singleton","Decorator"], ans:2, exp:"This is the Singleton pattern — it ensures only one instance of DB can ever exist by caching it in _instance." },
    ],
  },
  dsa: {
    easy: [
      { q:"What data structure follows LIFO (Last In, First Out)?", code:null, opts:["Queue","Stack","Linked List","Array"], ans:1, exp:"A Stack uses LIFO: the last element pushed is the first one popped." },
      { q:"What is the time complexity of accessing an element by index in a list?", code:null, opts:["O(n)","O(log n)","O(1)","O(n²)"], ans:2, exp:"List index access is O(1) — Python lists are backed by arrays, so indexing is constant time." },
      { q:"What does a queue data structure do?", code:null, opts:["LIFO","FIFO","Random access","Sorted order"], ans:1, exp:"A Queue uses FIFO (First In, First Out): the first element enqueued is the first to be dequeued." },
      { q:"Which Python built-in is a key-value data structure?", code:null, opts:["list","tuple","dict","set"], ans:2, exp:"A dict (dictionary) stores key-value pairs, allowing fast lookup by key." },
      { q:"What is the length of this list?", code:"arr = [10, 20, 30, 40, 50]", opts:["4","5","6","3"], ans:1, exp:"The list contains 5 elements: 10,20,30,40,50." },
    ],
    medium: [
      { q:"What is the time complexity of searching an element in a sorted list using binary search?", code:null, opts:["O(n)","O(1)","O(log n)","O(n log n)"], ans:2, exp:"Binary search halves the search space each step, giving O(log n) time complexity." },
      { q:"What does append() do to a Python list?", code:null, opts:["Adds to beginning","Removes last element","Adds to end","Sorts the list"], ans:2, exp:"list.append(x) adds element x to the end of the list in O(1) amortized time." },
      { q:"What happens when you remove an element from the middle of a Python list?", code:null, opts:["O(1)","O(n) — elements shift","O(log n)","No effect"], ans:1, exp:"Removing from the middle requires shifting all subsequent elements left, which is O(n)." },
      { q:"Which is the correct way to implement a stack using a Python list?", code:null, opts:["append/pop from index 0","append/pop from end","insert/remove from middle","deque only"], ans:1, exp:"Use append() to push and pop() (no argument) to pop from the end — both are O(1)." },
      { q:"What is the output?", code:"from collections import deque\nd = deque([1,2,3])\nd.appendleft(0)\nprint(list(d))", opts:["[1,2,3,0]","[0,1,2,3]","[0,3,2,1]","Error"], ans:1, exp:"appendleft() adds to the front of the deque: [0,1,2,3]." },
    ],
    hard: [
      { q:"What is the average time complexity of lookup in a hash table?", code:null, opts:["O(n)","O(log n)","O(1)","O(n²)"], ans:2, exp:"Hash tables use a hash function to map keys to buckets. Average case lookup is O(1), worst case O(n) due to collisions." },
      { q:"Which traversal visits: left subtree → node → right subtree?", code:null, opts:["Pre-order","Post-order","In-order","Level-order"], ans:2, exp:"In-order traversal (left-node-right) produces sorted output when applied to a Binary Search Tree." },
      { q:"What is the time complexity of merge sort?", code:null, opts:["O(n)","O(n log n)","O(n²)","O(log n)"], ans:1, exp:"Merge sort divides the array in log n steps, and each level does O(n) work — total O(n log n)." },
      { q:"What is a min-heap property?", code:null, opts:["Parent ≥ children","Parent ≤ children","Sorted left to right","Balanced tree"], ans:1, exp:"In a min-heap, every parent node is less than or equal to its children, so the minimum is always at the root." },
      { q:"What does this do?", code:"graph = {1:[2,3], 2:[4], 3:[4], 4:[]}\nvisited = []\nqueue = [1]\nwhile queue:\n    node = queue.pop(0)\n    if node not in visited:\n        visited.append(node)\n        queue += graph[node]", opts:["DFS","BFS","Dijkstra","Topological Sort"], ans:1, exp:"Using a queue (pop from front) and visiting neighbors level by level is Breadth-First Search (BFS)." },
    ],
  },
};

// ═══════════════════════════════════════════
// Q-LEARNING ENGINE
// ═══════════════════════════════════════════

const DIFFS       = ['easy', 'medium', 'hard'];
const DIFF_IDX    = { easy:0, medium:1, hard:2 };
const DIFF_LABELS = ['Easy', 'Medium', 'Hard'];
const DIFF_COLORS = { easy:'#2d7d4f', medium:'#c47e2b', hard:'#c23b2e' };
const DIFF_DOT    = { easy:'#2d7d4f', medium:'#c47e2b', hard:'#c23b2e' };

// Reward table: indexed by difficulty and outcome
const REWARD = {
  easy:   { correct: +5,  wrong: -3 },
  medium: { correct: +10, wrong: -5 },
  hard:   { correct: +18, wrong: -6 },
};

// Q-table: rows = states (easy/medium/hard), cols = actions (stay/go_up/go_down)
// state:  0 = easy,  1 = medium,  2 = hard
// action: 0 = stay,  1 = go_up,   2 = go_down
let Q = [
  [0, 0, 0],  // easy:   stay, up, down
  [0, 0, 0],  // medium: stay, up, down
  [0, 0, 0],  // hard:   stay, up, down
];

const ALPHA     = 0.10;  // learning rate
const GAMMA     = 0.90;  // discount factor
let   epsilon   = 1.0;   // exploration rate (starts fully exploratory)
const EPS_DECAY = 0.88;  // decay multiplier per step
const EPS_MIN   = 0.05;  // minimum epsilon (always explore a little)
let   qUpdates  = 0;     // counter for sidebar display

/**
 * Bellman update rule:
 * Q(s, a) ← Q(s, a) + α * [ r + γ * max_a' Q(s', a') − Q(s, a) ]
 *
 * @param {number} state      - Current state index (0/1/2)
 * @param {number} action     - Action taken (0/1/2)
 * @param {number} reward     - Reward received
 * @param {number} nextState  - Next state index (0/1/2)
 */
function bellmanUpdate(state, action, reward, nextState) {
  const maxQ_next = Math.max(...Q[nextState]);
  Q[state][action] = Q[state][action] + ALPHA * (reward + GAMMA * maxQ_next - Q[state][action]);
  qUpdates++;
  epsilon = Math.max(EPS_MIN, epsilon * EPS_DECAY);
}

/**
 * Epsilon-greedy action selection.
 * With probability epsilon → explore (random action).
 * Otherwise            → exploit (best known action for this state).
 *
 * @param {number} state - Current state index (0/1/2)
 * @returns {number} action index (0/1/2)
 */
function chooseAction(state) {
  if (Math.random() < epsilon) {
    return Math.floor(Math.random() * 3);   // Explore
  } else {
    const maxVal = Math.max(...Q[state]);
    return Q[state].indexOf(maxVal);         // Exploit
  }
}

/**
 * Map a (currentDifficulty, action) pair to the resulting difficulty.
 *
 * @param {string} currentDiff - 'easy' | 'medium' | 'hard'
 * @param {number} action      - 0 = stay, 1 = go_up, 2 = go_down
 * @returns {string} next difficulty
 */
function applyAction(currentDiff, action) {
  const idx = DIFF_IDX[currentDiff];
  if (action === 0) return DIFFS[idx];                       // stay
  if (action === 1) return DIFFS[Math.min(2, idx + 1)];     // go up   (cap at hard)
  if (action === 2) return DIFFS[Math.max(0, idx - 1)];     // go down (floor at easy)
  return currentDiff;
}

// ═══════════════════════════════════════════
// APP STATE
// ═══════════════════════════════════════════
let state = {
  name:            'Student',
  topic:           'python',
  difficulty:      'medium',
  score:           0,
  qNum:            0,
  totalQ:          10,
  correct:         0,
  history:         [],
  breakdown:       { easy:{c:0, t:0}, medium:{c:0, t:0}, hard:{c:0, t:0} },
  used:            {},
  currentQuestion: null,
  prevDiff:        null,
};

let selectedTopic = 'python';

// ═══════════════════════════════════════════
// UI HELPERS
// ═══════════════════════════════════════════

/** Shorthand for document.getElementById */
function $(id) {
  return document.getElementById(id);
}

/** Show one screen, hide all others */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(function(s) {
    s.classList.remove('active');
  });
  $(id).classList.add('active');
}

/** Update the topbar level badge and score */
function updateTopbar() {
  var lvl = state.difficulty;
  $('topLevelDot').style.background    = DIFF_DOT[lvl];
  $('topLevelLabel').textContent       = DIFF_LABELS[DIFF_IDX[lvl]];
  $('topScoreLabel').textContent       = 'Score: ' + state.score;
}

/** Re-render the Q-table in the sidebar */
function renderQTable() {
  var body       = $('qTableBody');
  body.innerHTML = '';

  var stateDiffs = ['easy', 'medium', 'hard'];

  stateDiffs.forEach(function(d, si) {
    var row       = document.createElement('div');
    row.className = 'q-row';

    var label       = document.createElement('div');
    label.className = 'q-label';
    label.textContent = DIFF_LABELS[si];
    row.appendChild(label);

    var maxVal = Math.max(...Q[si]);

    Q[si].forEach(function(val, ai) {
      var cell       = document.createElement('div');
      cell.className = 'q-cell' + (val === maxVal && val !== 0 ? ' best' : '');

      var rounded   = val.toFixed(1);
      var intensity = Math.abs(val) / 20;

      if (val > 0) {
        cell.style.background = 'rgba(45,125,79,' + Math.min(0.25, intensity) + ')';
        cell.style.color      = '#1a4a2e';
      } else if (val < 0) {
        cell.style.background = 'rgba(194,59,46,' + Math.min(0.2, Math.abs(intensity)) + ')';
        cell.style.color      = '#6b1a14';
      }

      cell.textContent = val === 0 ? '0.0' : rounded;
      row.appendChild(cell);
    });

    body.appendChild(row);
  });

  // Sync RL parameter display
  $('statEpsilon').textContent = epsilon.toFixed(2);
  $('statAlpha').textContent   = ALPHA.toFixed(2);
  $('statGamma').textContent   = GAMMA.toFixed(2);
  $('statUpdates').textContent = qUpdates;
}

/** Update the 5-segment difficulty gauge in the sidebar */
function updateDiffGauge(diff) {
  var diffMap = { easy: 1, medium: 2.5, hard: 4.2 };
  var val     = diffMap[diff];
  var segs    = 5;

  for (var i = 0; i < segs; i++) {
    var seg       = $('seg' + i);
    var threshold = (i + 1) * (5 / segs);
    seg.style.background = val >= threshold - 0.5
      ? (diff === 'easy' ? 'var(--green)' : diff === 'medium' ? 'var(--gold)' : 'var(--red)')
      : 'var(--border)';
  }

  $('diffCurrentLabel').textContent  = DIFF_LABELS[DIFF_IDX[diff]];
  $('diffCurrentLabel').style.color  = DIFF_COLORS[diff];
}

/** Prepend a new entry to the session log */
function addLog(correct, diff, qText) {
  var log         = $('sessionLog');
  var placeholder = log.querySelector('div[style]');
  if (placeholder) placeholder.remove();

  var entry       = document.createElement('div');
  entry.className = 'log-entry ' + (correct ? 'correct' : 'wrong');

  var short = qText.length > 32 ? qText.slice(0, 32) + '…' : qText;
  entry.innerHTML = '<span class="log-icon">' + (correct ? '✓' : '✗') + '</span>'
    + '<span class="log-text">' + DIFF_LABELS[DIFF_IDX[diff]] + ' · ' + short + '</span>';

  log.insertBefore(entry, log.firstChild);
  if (log.children.length > 6) log.removeChild(log.lastChild);
}

// ═══════════════════════════════════════════
// QUIZ LOGIC
// ═══════════════════════════════════════════

/** Called when the user clicks a topic chip on the welcome screen */
function selectChip(btn, topic) {
  document.querySelectorAll('.topic-chip').forEach(function(b) {
    b.classList.remove('active');
  });
  btn.classList.add('active');
  selectedTopic = topic;
}

/** Called when the user clicks "Begin Adaptive Quiz" */
function startQuiz() {
  var nameEl  = $('studentName');
  state.name  = nameEl.value.trim() || 'Student';
  state.topic = selectedTopic;

  // Reset all mutable state
  state.difficulty  = 'medium';
  state.score       = 0;
  state.qNum        = 0;
  state.correct     = 0;
  state.history     = [];
  state.breakdown   = { easy:{c:0, t:0}, medium:{c:0, t:0}, hard:{c:0, t:0} };
  state.used        = {};

  // Reset Q-learning engine
  Q        = [[0,0,0],[0,0,0],[0,0,0]];
  epsilon  = 1.0;
  qUpdates = 0;

  // Initialise per-difficulty used-question sets
  DIFFS.forEach(function(d) { state.used[d] = new Set(); });

  showScreen('screen-quiz');
  updateTopbar();
  updateDiffGauge('medium');
  renderQTable();
  renderQuestion();
}

/** Pick an unused question at the current difficulty; cycles when pool exhausted */
function pickQuestion() {
  var pool      = QUESTIONS[state.topic][state.difficulty];
  var available = pool.filter(function(_, i) {
    return !state.used[state.difficulty].has(i);
  });

  if (available.length === 0) {
    // All questions seen — reset this difficulty's used set and redraw
    state.used[state.difficulty] = new Set();
    return pool[Math.floor(Math.random() * pool.length)];
  }

  var idx = Math.floor(Math.random() * available.length);
  var q   = available[idx];
  state.used[state.difficulty].add(pool.indexOf(q));
  return q;
}

/** Render the next question onto the quiz screen */
function renderQuestion() {
  if (state.qNum >= state.totalQ) {
    showResults();
    return;
  }

  state.prevDiff       = state.difficulty;
  state.currentQuestion = pickQuestion();
  var q                 = state.currentQuestion;

  // ── Quiz header ──
  $('qhName').textContent  = state.name;
  $('qhMeta').textContent  = 'Question ' + (state.qNum + 1) + ' of ' + state.totalQ
    + ' · ' + state.topic.charAt(0).toUpperCase() + state.topic.slice(1);

  var pct = (state.qNum / state.totalQ) * 100;
  $('progFill').style.width   = pct + '%';
  $('qhProgPct').textContent  = Math.round(pct) + '%';
  $('qhScore').textContent    = state.score;

  // ── Difficulty chip ──
  var diffChip       = $('diffChip');
  diffChip.className = 'diff-chip ' + state.difficulty;
  diffChip.textContent = state.difficulty === 'easy'   ? '● Easy'
                       : state.difficulty === 'medium' ? '● Medium'
                       :                                 '● Hard';

  $('rlNote').textContent = 'ε = ' + epsilon.toFixed(2) + ' · '
    + (epsilon > 0.5 ? 'exploring' : 'exploiting');

  // ── Question body ──
  $('qTopicTag').textContent = state.topic.charAt(0).toUpperCase() + state.topic.slice(1);
  $('qNum').textContent      = 'Q' + (state.qNum + 1);
  $('qText').textContent     = q.q;

  if (q.code) {
    $('qCode').textContent    = q.code;
    $('qCode').style.display  = 'block';
  } else {
    $('qCode').style.display  = 'none';
  }

  // ── Answer options ──
  var optsEl = $('qOptions');
  optsEl.innerHTML = '';
  var letters = ['A', 'B', 'C', 'D'];

  q.opts.forEach(function(opt, i) {
    var btn       = document.createElement('button');
    btn.className = 'opt-btn';
    btn.innerHTML = '<span class="opt-letter">' + letters[i] + '</span><span>' + opt + '</span>';
    btn.onclick   = (function(idx, b) {
      return function() { handleAnswer(idx, b); };
    })(i, btn);
    optsEl.appendChild(btn);
  });

  // ── Reset feedback / next button / RL transition ──
  $('feedbackPanel').className  = 'feedback-panel';
  $('btnNext').className        = 'btn-next';
  $('rlTransition').className   = 'rl-transition';

  // ── Re-trigger card entrance animation ──
  var card         = $('questionCard');
  card.style.animation = 'none';
  card.offsetHeight;   // force reflow
  card.style.animation = 'cardIn 0.35s cubic-bezier(.4,0,.2,1)';
}

/** Called when the user clicks an answer option */
function handleAnswer(chosen, btn) {
  var q       = state.currentQuestion;
  var correct = chosen === q.ans;
  var diff    = state.difficulty;
  var diffIdx = DIFF_IDX[diff];

  // Disable all option buttons
  document.querySelectorAll('.opt-btn').forEach(function(b) { b.disabled = true; });

  // Highlight chosen answer
  btn.classList.add(correct ? 'correct' : 'wrong');
  if (!correct) {
    document.querySelectorAll('.opt-btn')[q.ans].classList.add('show-correct');
  }

  // ── Update app state ──
  state.qNum++;
  state.breakdown[diff].t++;
  var reward = REWARD[diff][correct ? 'correct' : 'wrong'];
  state.score += reward;
  if (correct) { state.correct++; state.breakdown[diff].c++; }
  state.history.push({ diff: diff, correct: correct, q: q.q });

  // ── Q-learning: choose action → compute next difficulty → Bellman update ──
  var action      = chooseAction(diffIdx);
  var nextDiff    = applyAction(diff, action);
  var nextDiffIdx = DIFF_IDX[nextDiff];

  bellmanUpdate(diffIdx, action, reward, nextDiffIdx);

  // ── Feedback panel ──
  var panel       = $('feedbackPanel');
  panel.className = 'feedback-panel show ' + (correct ? 'fb-correct' : 'fb-wrong');

  $('fbIcon').textContent  = correct ? '✅' : '❌';
  $('fbTitle').textContent = correct ? 'Correct! Well done.' : 'Not quite right.';
  $('fbDetail').textContent = q.exp;

  var rewardEl       = $('fbReward');
  rewardEl.textContent = (reward > 0 ? '+' : '') + reward;
  rewardEl.className   = 'fb-rl-val ' + (reward > 0 ? 'pos' : 'neg');

  // ── RL difficulty-transition notice ──
  if (nextDiff !== diff) {
    var tr       = $('rlTransition');
    var goingUp  = DIFF_IDX[nextDiff] > diffIdx;
    tr.className = 'rl-transition show ' + (goingUp ? 'up' : 'down');

    $('rltIcon').textContent  = goingUp ? '🚀' : '🔄';
    $('rltTitle').textContent = goingUp
      ? 'Difficulty increasing to ' + DIFF_LABELS[nextDiffIdx] + '!'
      : 'Difficulty lowered to '    + DIFF_LABELS[nextDiffIdx];
    $('rltSub').textContent   = 'Q-agent chose action "'
      + ['stay', 'increase', 'decrease'][action]
      + '" (reward: ' + (reward > 0 ? '+' : '') + reward + ')';
  }

  // ── Commit next difficulty ──
  state.difficulty = nextDiff;

  addLog(correct, diff, q.q);
  updateTopbar();
  updateDiffGauge(nextDiff);
  renderQTable();

  // ── Show next-question button ──
  var nextBtn       = $('btnNext');
  nextBtn.className = 'btn-next show';
  nextBtn.textContent = state.qNum >= state.totalQ ? 'See My Results →' : 'Next Question →';
}

/** Called when the "Next Question" button is clicked */
function nextQuestion() {
  renderQuestion();
}

// ═══════════════════════════════════════════
// RESULTS
// ═══════════════════════════════════════════

/** Compute and render the final results screen */
function showResults() {
  showScreen('screen-result');

  // ── Determine final inferred level from performance ──
  var hardAcc = state.breakdown.hard.t   > 0 ? state.breakdown.hard.c   / state.breakdown.hard.t   : 0;
  var medAcc  = state.breakdown.medium.t > 0 ? state.breakdown.medium.c / state.breakdown.medium.t : 0;

  var finalLevel;
  if (hardAcc >= 0.6) {
    finalLevel = 'hard';
  } else if (medAcc >= 0.6 || state.difficulty === 'medium' || state.difficulty === 'hard') {
    finalLevel = 'medium';
  } else {
    finalLevel = 'easy';
  }

  var configs = {
    easy: {
      icon: '🌱',
      pill: ['🌱 Beginner', '#2d7d4f', '#e8f5ee'],
      title: "You're building your foundation!",
      desc:  "Great effort, " + state.name + "! You're at the Beginner level. Focus on core Python concepts — variables, data types, and basic control flow. Every expert started here. Keep going!",
    },
    medium: {
      icon: '⚡',
      pill: ['⚡ Intermediate', '#c47e2b', '#fdf3e3'],
      title: "Solid intermediate skills!",
      desc:  "Well done, " + state.name + "! You're at the Intermediate level. You have a good grip on the fundamentals and can tackle moderate challenges. Push toward the harder content!",
    },
    hard: {
      icon: '🏆',
      pill: ['🏆 Advanced', '#c23b2e', '#fdecea'],
      title: "Impressive advanced knowledge!",
      desc:  "Excellent work, " + state.name + "! You're at the Advanced level. You've demonstrated strong command of complex topics. Keep challenging yourself with real projects!",
    },
  };

  var cfg = configs[finalLevel];

  $('resIcon').textContent = cfg.icon;

  var pill              = $('resLevelPill');
  pill.textContent      = cfg.pill[0];
  pill.style.color      = cfg.pill[1];
  pill.style.background = cfg.pill[2];
  pill.style.borderColor = cfg.pill[1];

  $('resTitle').textContent = cfg.title;
  $('resDesc').textContent  = cfg.desc;

  $('rsTotalScore').textContent = state.score;
  $('rsAccuracy').textContent   = Math.round((state.correct / state.totalQ) * 100) + '%';
  $('rsCorrect').textContent    = state.correct + '/' + state.totalQ;
  $('rsFinalLevel').textContent = DIFF_LABELS[DIFF_IDX[finalLevel]];

  // ── Animated breakdown bars ──
  ['easy', 'medium', 'hard'].forEach(function(d, i) {
    var bd  = state.breakdown[d];
    var pct = bd.t > 0 ? Math.round((bd.c / bd.t) * 100) : 0;
    var ids = ['Easy', 'Med', 'Hard'];

    setTimeout(function() {
      $('bd' + ids[i]).style.width = pct + '%';
    }, 300 + i * 120);

    $('bd' + ids[i] + 'Num').textContent = bd.c + '/' + bd.t;
  });

  // ── RL difficulty journey dots ──
  var track      = $('journeyTrack');
  track.innerHTML = '';

  state.history.forEach(function(h, i) {
    if (i > 0) {
      var arrow       = document.createElement('div');
      arrow.className = 'journey-arrow';
      arrow.textContent = '→';
      track.appendChild(arrow);
    }

    var step       = document.createElement('div');
    step.className = 'journey-step';

    var dot       = document.createElement('div');
    dot.className = 'journey-dot ' + (h.correct ? 'correct' : 'wrong');
    dot.textContent = h.correct ? '✓' : '✗';
    dot.title     = 'Q' + (i + 1) + ': ' + h.diff + ' · ' + (h.correct ? 'Correct' : 'Wrong');

    var lbl       = document.createElement('div');
    lbl.className = 'journey-dot-title';
    lbl.textContent = h.diff[0].toUpperCase();

    step.appendChild(dot);
    step.appendChild(lbl);
    track.appendChild(step);
  });

  // ── Sync topbar ──
  $('topLevelDot').style.background = DIFF_DOT[finalLevel];
  $('topLevelLabel').textContent    = DIFF_LABELS[DIFF_IDX[finalLevel]];
  $('topScoreLabel').textContent    = 'Score: ' + state.score;
}

/** "Try Again" button — restart with the same topic */
function restartQuiz() {
  startQuiz();
}

/** "Change Topic" button — return to welcome screen */
function backToHome() {
  showScreen('screen-welcome');
  $('topLevelDot').style.background = 'var(--ink3)';
  $('topLevelLabel').textContent    = 'Not Started';
  $('topScoreLabel').textContent    = 'Score: 0';
}
