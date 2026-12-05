import type { JournalEntry, MoocCase, PersistedAppState } from '../types/coach';

export const MOOC_CASES: MoocCase[] = [
  {
    id: 'py-gradebook-mutable-default',
    title: 'Gradebook Aggregator',
    course: 'CS101: Python Data Structures',
    difficulty: 'Intermediate',
    language: 'Python',
    bugCategory: 'Mutable Default State',
    summary:
      'Recording scores for a second student unexpectedly inherits grades from the first student.',
    code: `def record_grade(student_name, score, gradebook=[]):
    gradebook.append(score)
    return {"student": student_name, "scores": gradebook}

alice = record_grade("Alice", 92)
bob = record_grade("Bob", 85)

assert alice["scores"] == [92]
assert bob["scores"] == [85], f"Expected [85], got {bob['scores']}"`,
    errorLog: `Traceback (most recent call last):
  File "gradebook_test.py", line 9, in <module>
    assert bob["scores"] == [85], f"Expected [85], got {bob['scores']}"
AssertionError: Expected [85], got [92, 85]`,
    focusLines: [1, 2, 6],
    initialHintStage: 2,
    initialMessages: [
      {
        id: 'init-1',
        role: 'coach',
        stage: 1,
        timestamp: '09:14',
        content:
          'Look at the AssertionError on line 9: when Bob is graded with a single score of 85, his list contains [92, 85]. Where in the program did the value 92 come from?',
        conceptualHint:
          'Connect the extra element in Bob’s list back to an earlier call to record_grade.',
      },
      {
        id: 'init-2',
        role: 'student',
        timestamp: '09:15',
        content:
          '92 was Alice’s score on line 5, but I did not pass Alice’s list into Bob’s call on line 6.',
      },
      {
        id: 'init-3',
        role: 'coach',
        stage: 2,
        timestamp: '09:15',
        content:
          'Exactly right—you omitted the third argument on both line 5 and line 6. In Python, when is a default parameter value like [] created: once when the function is defined on line 1, or fresh every time the function is called?',
        conceptualHint:
          'Compare function definition time vs. function invocation time for mutable objects in Python.',
      },
    ],
    dryRunSteps: [
      {
        step: 1,
        line: 1,
        variableState: 'record_grade.__defaults__ = ([],)',
        expectedVsActual:
          'Expected: blueprint only | Actual: one shared list object allocated at definition time',
      },
      {
        step: 2,
        line: 5,
        variableState: 'student_name="Alice", score=92, gradebook=[92]',
        expectedVsActual:
          'Expected: [92] | Actual: [92] (mutates the shared default list)',
      },
      {
        step: 3,
        line: 6,
        variableState: 'student_name="Bob", score=85',
        expectedVsActual:
          'Expected: fresh empty list before append | Actual: reuses the existing default reference',
      },
      {
        step: 4,
        line: 9,
        variableState: 'bob["scores"] = ?',
        expectedVsActual: 'Checkpoint: predict bob["scores"] right before AssertionError',
        isCheckpoint: true,
        actualValueAtCrash: '[92, 85]',
        acceptedAnswers: ['[92, 85]', '[92,85]', '92, 85'],
        hintForPrediction:
          'Remember that gradebook still points to the same list object Alice appended 92 into.',
      },
    ],
  },
  {
    id: 'js-async-course-fetcher',
    title: 'Course Progress Fetcher',
    course: 'WEB204: Asynchronous JavaScript',
    difficulty: 'Intermediate',
    language: 'JavaScript',
    bugCategory: 'Unresolved Promise Access',
    summary:
      'Counting completed modules crashes because the helper returns before the network promise settles.',
    code: `async function fetchCompletedModules(studentId) {
  const response = await fetch(\`/api/progress/\${studentId}\`);
  return response.json();
}

function summarizeProgress(studentId) {
  const modules = fetchCompletedModules(studentId);
  console.log("Completed count:", modules.completed.length);
  return modules.completed.length;
}

summarizeProgress("stu_402");`,
    errorLog: `TypeError: Cannot read properties of undefined (reading 'length')
    at summarizeProgress (progress.js:8:52)
    at Object.<anonymous> (progress.js:12:1)`,
    focusLines: [1, 6, 7, 8],
    initialHintStage: 1,
    initialMessages: [
      {
        id: 'js-init-1',
        role: 'coach',
        stage: 1,
        timestamp: '10:02',
        content:
          'Line 8 throws a TypeError while reading .length on modules.completed. Since fetchCompletedModules is marked async on line 1, what kind of object does calling it on line 7 return immediately?',
        conceptualHint:
          'Inspect the return type of an async function when invoked without awaiting its completion.',
      },
    ],
    dryRunSteps: [
      {
        step: 1,
        line: 12,
        variableState: 'studentId = "stu_402"',
        expectedVsActual: 'Expected: begins summary flow | Actual: enters summarizeProgress',
      },
      {
        step: 2,
        line: 7,
        variableState: 'modules = Promise { <pending> }',
        expectedVsActual:
          'Expected: parsed JSON object { completed: [...] } | Actual: unresolved Promise object',
      },
      {
        step: 3,
        line: 8,
        variableState: 'modules.completed = ?',
        expectedVsActual: 'Checkpoint: predict the value of modules.completed on line 8',
        isCheckpoint: true,
        actualValueAtCrash: 'undefined',
        acceptedAnswers: ['undefined'],
        hintForPrediction:
          'A pending Promise object does not have a .completed property on it.',
      },
    ],
  },
  {
    id: 'py-binary-search-bounds',
    title: 'Binary Search Quiz',
    course: 'CS201: Algorithms & Complexity',
    difficulty: 'Core CS',
    language: 'Python',
    bugCategory: 'Off-by-One Boundary Condition',
    summary:
      'Searching for a score higher than every element in a sorted array triggers an IndexError.',
    code: `def find_score(sorted_scores, target):
    low = 0
    high = len(sorted_scores)

    while low <= high:
        mid = (low + high) // 2
        if sorted_scores[mid] == target:
            return mid
        elif sorted_scores[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

print(find_score([60, 72, 84, 91], 99))`,
    errorLog: `Traceback (most recent call last):
  File "binary_search.py", line 15, in <module>
    print(find_score([60, 72, 84, 91], 99))
  File "binary_search.py", line 7, in find_score
    if sorted_scores[mid] == target:
IndexError: list index out of range`,
    focusLines: [3, 5, 6, 7],
    initialHintStage: 1,
    initialMessages: [
      {
        id: 'bs-init-1',
        role: 'coach',
        stage: 1,
        timestamp: '11:20',
        content:
          'For a 4-element list, valid indices are 0 through 3. Look at line 3 and line 5: what range of values can low and high take, and why does that allow mid to reach an invalid index on line 7?',
        conceptualHint:
          'Compare inclusive loop bounds (low <= high) with how high is initialized.',
      },
    ],
    dryRunSteps: [
      {
        step: 1,
        line: 3,
        variableState: 'low=0, high=4, len=4',
        expectedVsActual:
          'Expected: inclusive upper index 3 | Actual: high initialized to 4 (past last index)',
      },
      {
        step: 2,
        line: 6,
        variableState: 'iter 1: mid=2 (val 84 < 99) -> low=3',
        expectedVsActual: 'Expected: narrows to right half | Actual: low becomes 3, high=4',
      },
      {
        step: 3,
        line: 6,
        variableState: 'iter 2: mid=3 (val 91 < 99) -> low=4',
        expectedVsActual: 'Expected: terminates loop | Actual: low=4, high=4 so low <= high holds',
      },
      {
        step: 4,
        line: 7,
        variableState: 'iter 3: mid = ?',
        expectedVsActual: 'Checkpoint: predict mid when low=4 and high=4',
        isCheckpoint: true,
        actualValueAtCrash: '4',
        acceptedAnswers: ['4', 'mid=4', 'mid = 4'],
        hintForPrediction:
          'Evaluate (low + high) // 2 when both low and high equal 4.',
      },
    ],
  },
  {
    id: 'cpp-linked-list-traversal',
    title: 'Linked List Node Counter',
    course: 'CS220: Systems Programming in C++',
    difficulty: 'Core CS',
    language: 'C++',
    bugCategory: 'Null Pointer Dereference',
    summary:
      'Counting nodes in a singly linked list crashes with a segmentation fault at the tail node.',
    code: `#include <iostream>

struct Node {
    int value;
    Node* next;
};

int countNodes(Node* head) {
    int count = 0;
    Node* curr = head;
    while (curr->next != nullptr) {
        count++;
        curr = curr->next;
    }
    return count;
}

int main() {
    Node* emptyHead = nullptr;
    std::cout << countNodes(emptyHead) << std::endl;
    return 0;
}`,
    errorLog: `Program terminated with signal SIGSEGV, Segmentation fault.
#0  0x000055a1 in countNodes (head=0x0) at list_counter.cpp:11
11      while (curr->next != nullptr) {`,
    focusLines: [11, 19, 20],
    initialHintStage: 1,
    initialMessages: [
      {
        id: 'cpp-init-1',
        role: 'coach',
        stage: 1,
        timestamp: '14:05',
        content:
          'The crash points directly to line 11 with head=0x0 (nullptr). Before checking curr->next, what must be verified about curr itself?',
        conceptualHint:
          'Trace what happens when the arrow operator (->) dereferences a pointer whose address is 0x0.',
      },
    ],
    dryRunSteps: [
      {
        step: 1,
        line: 19,
        variableState: 'emptyHead = nullptr (0x0)',
        expectedVsActual: 'Expected: empty list input | Actual: null head pointer passed',
      },
      {
        step: 2,
        line: 10,
        variableState: 'count = 0, curr = nullptr',
        expectedVsActual: 'Expected: loop safely skips | Actual: enters while condition check',
      },
      {
        step: 3,
        line: 11,
        variableState: 'curr->next evaluation = ?',
        expectedVsActual: 'Checkpoint: what happens when line 11 evaluates curr->next?',
        isCheckpoint: true,
        actualValueAtCrash: 'SIGSEGV (null dereference)',
        acceptedAnswers: ['sigsegv', 'segfault', 'segmentation fault', 'crash', 'nullptr dereference', 'null dereference'],
        hintForPrediction:
          'curr is 0x0, so accessing ->next attempts to read memory at offset from null.',
      },
    ],
  },
];

export const INITIAL_JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: 'journal-1',
    caseId: 'py-gradebook-mutable-default',
    title: 'Gradebook Aggregator',
    date: '2026-12-05',
    language: 'Python',
    rootCauseCategory: 'Mutable Default State',
    status: 'In Progress',
    highestHintStage: 2,
    guardrailBlocks: 0,
    takeawayNote:
      'Default arguments in Python are bound once at function definition time, not on each call.',
    codeSnapshot: MOOC_CASES[0].code,
    errorLogSnapshot: MOOC_CASES[0].errorLog,
  },
  {
    id: 'journal-2',
    title: 'Recursion Base Case Drift',
    date: '2026-12-03',
    language: 'Python',
    rootCauseCategory: 'Missing Termination Condition',
    status: 'Solved Independently',
    highestHintStage: 2,
    guardrailBlocks: 0,
    takeawayNote:
      'Always verify that negative inputs cannot skip past the == 0 base case.',
    codeSnapshot: `def countdown(n):\n    if n == 0:\n        return\n    countdown(n - 2)`,
    errorLogSnapshot: 'RecursionError: maximum recursion depth exceeded',
  },
  {
    id: 'journal-3',
    title: 'Array Reference Aliasing in Quiz Grader',
    date: '2026-12-01',
    language: 'JavaScript',
    rootCauseCategory: 'Shared Object Mutation',
    status: 'Solved Independently',
    highestHintStage: 3,
    guardrailBlocks: 1,
    takeawayNote:
      'Assigning an array to a new variable copies the reference; mutating it alters both views.',
    codeSnapshot: `const backup = scores;\nbackup.sort();`,
    errorLogSnapshot: 'Expected original order [90, 70, 80], got [70, 80, 90]',
  },
];

export function createInitialAppState(): PersistedAppState {
  const firstCase = MOOC_CASES[0];
  return {
    version: 1,
    activeTab: 'studio',
    guardrailAuditCount: 1,
    session: {
      activeCaseId: firstCase.id,
      title: firstCase.title,
      language: firstCase.language,
      code: firstCase.code,
      errorLog: firstCase.errorLog,
      rootCauseCategory: firstCase.bugCategory,
      focusLines: [...firstCase.focusLines],
      hintStage: firstCase.initialHintStage,
      messages: firstCase.initialMessages.map((m) => ({ ...m })),
      dryRunSteps: firstCase.dryRunSteps.map((s) => ({ ...s })),
      predictionInput: '',
      predictionSubmitted: false,
      predictionMatchesActual: null,
      isSolved: false,
    },
    journal: INITIAL_JOURNAL_ENTRIES.map((entry) => ({ ...entry })),
  };
}
